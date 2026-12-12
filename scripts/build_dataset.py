import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "data" / "raw"
OUTPUT_JSON_PATH = ROOT_DIR / "data" / "processed" / "5leagues_players.json"


def find_col(df: pd.DataFrame, candidates: list[str]) -> str | None:
    """후보 이름 중 데이터프레임에 실제로 존재하는 첫 번째 컬럼명을 반환합니다."""
    for c in candidates:
        if c in df.columns:
            return c
    return None


def get_num_series(df: pd.DataFrame, candidates: list[str], default: float = 0.0) -> pd.Series:
    """후보 컬럼 중 존재하는 값을 숫자형 Series로 반환합니다."""
    col = find_col(df, candidates)
    if col is None:
        return pd.Series(np.full(len(df), default, dtype=float), index=df.index)
    return pd.to_numeric(df[col], errors="coerce").fillna(default)


def normalize_score(series: pd.Series, low: int = 55, high: int = 95) -> pd.Series:
    """NumPy 백분위 기반으로 원본 지표를 55~95 점수로 정규화합니다."""
    arr = pd.to_numeric(series, errors="coerce").fillna(0.0).to_numpy(dtype=float)
    if len(arr) == 0 or np.all(arr == arr[0]):
        return pd.Series(np.full(len(arr), 70, dtype=int), index=series.index)
    ranks = pd.Series(arr).rank(pct=True).to_numpy()
    scaled = np.round(low + ranks * (high - low)).astype(int)
    return pd.Series(np.clip(scaled, low, high), index=series.index)


def clean_league_name(raw_comp: str) -> str:
    """'eng Premier League' -> 'Premier League' 처럼 국가 코드를 제거합니다."""
    text = str(raw_comp).strip()
    prefixes = ("eng ", "es ", "de ", "it ", "fr ")
    for p in prefixes:
        if text.lower().startswith(p):
            return text[len(p):].strip()
    return text


def simplify_position(raw_pos: str) -> str:
    """FBref 포지션 표기(DF,MF 등)를 GK/DF/MF/FW 중 하나로 단순화합니다."""
    pos = str(raw_pos).upper().split(",")[0].strip()
    if "GK" in pos:
        return "GK"
    if "DF" in pos or pos in {"CB", "LB", "RB", "WB"}:
        return "DF"
    if "FW" in pos or pos in {"ST", "CF", "LW", "RW"}:
        return "FW"
    return "MF"


def build_dataset() -> None:
    csv_files = sorted(RAW_DIR.glob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"{RAW_DIR} 폴더에 .csv 파일이 없습니다.")

    csv_path = csv_files[0]
    print(f"[INFO] 원본 CSV 로드: {csv_path.name}")
    df = pd.read_csv(csv_path)

    # 기본 정보 컬럼 자동 매핑
    col_player = find_col(df, ["Player", "player", "Name"])
    col_team = find_col(df, ["Squad", "Team", "squad", "team"])
    col_league = find_col(df, ["Comp", "League", "comp", "league"])
    col_pos = find_col(df, ["Pos", "pos", "Position"])

    if not all([col_player, col_team, col_league, col_pos]):
        raise ValueError(
            f"필수 컬럼 누락: Player={col_player}, Team={col_team}, League={col_league}, Pos={col_pos}"
        )

    # 결측치 행 제거
    df = df.dropna(subset=[col_player, col_team, col_league]).copy()

    # 출전 시간(Min) 및 90분 환산(90s)
    minutes = get_num_series(df, ["Min", "Min_stats_playing_time"], default=0.0)
    nineties = get_num_series(df, ["90s", "90s_stats_playing_time"], default=0.0)
    nineties = np.where(nineties > 0, nineties, minutes / 90.0)
    # 소수 출전 선수의 90분당 스탯 과대평가 방지(최소 1.5경기 분모 보정)
    denom = np.maximum(nineties, 1.5)

    # 1) 빌드업(PAS): 패스 성공률 + 90분당 전진패스(PrgP) + 90분당 전진드리블(PrgC)
    cmp_pct = get_num_series(df, ["Cmp%", "Cmp%_stats_passing"], default=75.0)
    prgp = get_num_series(df, ["PrgP", "PrgP_stats_passing"], default=0.0) / denom
    prgc = get_num_series(df, ["PrgC", "PrgC_stats_possession"], default=0.0) / denom
    pas_raw = cmp_pct * 0.45 + prgp * 7.5 + prgc * 4.5

    # 2) 수비력(DEF): 90분당 (태클 + 가로채기) + 리커버리 + 골키퍼 선방률 보정
    tkl_int = get_num_series(df, ["Tkl+Int", "Tkl+Int_stats_defense"], default=-1.0)
    if (tkl_int < 0).all():
        tkl = get_num_series(df, ["Tkl", "Tkl_stats_defense", "TklW_stats_misc"], default=0.0)
        inter = get_num_series(df, ["Int", "Int_stats_defense", "Int_stats_misc"], default=0.0)
        tkl_int = tkl + inter
    recov = get_num_series(df, ["Recov", "Recov_stats_misc"], default=0.0)
    save_pct = get_num_series(df, ["Save%", "Save%_stats_keeper"], default=0.0)
    def_raw = (tkl_int / denom) * 1.4 + (recov / denom) * 0.5 + (save_pct * 0.12)

    # 3) 결정력(FIN): 90분당 비페널티 기대득점(npxG) + 90분당 득점(Gls) + 도움(Ast)
    npxg = get_num_series(df, ["npxG", "xG", "npxG_stats_shooting"], default=0.0) / denom
    gls = get_num_series(df, ["Gls", "Gls_stats_shooting"], default=0.0) / denom
    ast = get_num_series(df, ["Ast", "Ast_stats_passing"], default=0.0) / denom
    fin_raw = npxg * 1.2 + gls * 1.0 + ast * 0.6

    df["LeagueClean"] = df[col_league].apply(clean_league_name)
    df["TeamClean"] = df[col_team].astype(str).str.strip()
    df["PlayerClean"] = df[col_player].astype(str).str.strip()
    df["PosSimple"] = df[col_pos].apply(simplify_position)
    df["MinClean"] = minutes.astype(int)

    df["pas"] = normalize_score(pas_raw)
    df["def"] = normalize_score(def_raw)
    df["fin"] = normalize_score(fin_raw)

    # 리그 -> 팀 -> 선수 구조로 JSON 생성
    database: dict[str, dict[str, list[dict]]] = {}
    for (league, team), group in df.groupby(["LeagueClean", "TeamClean"]):
        group_sorted = group.sort_values(by="MinClean", ascending=False).reset_index(drop=True)

        players_list = []
        for idx, row in group_sorted.iterrows():
            players_list.append({
                "name": row["PlayerClean"],
                "number": idx + 1,  # 원본 CSV에 등번호가 없으므로 출전시간 순번 부여
                "pos": row["PosSimple"],
                "minutes": int(row["MinClean"]),
                "is_starter": bool(idx < 11),
                "pas": int(row["pas"]),
                "def": int(row["def"]),
                "fin": int(row["fin"]),
            })

        database.setdefault(str(league), {})[str(team)] = players_list

    OUTPUT_JSON_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(database, f, ensure_ascii=False, indent=2)

    total_teams = sum(len(teams) for teams in database.values())
    print(f"[DONE] 저장 완료: {OUTPUT_JSON_PATH}")
    print(f"       리그 수: {len(database)}개 / 팀 수: {total_teams}개 / 총 선수 수: {len(df)}명")


if __name__ == "__main__":
    build_dataset()