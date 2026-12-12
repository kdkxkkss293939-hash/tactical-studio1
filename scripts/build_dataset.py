import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "data" / "raw"
TRANSFERS_PATH = ROOT_DIR / "data" / "transfers.json"
OUTPUT_JSON_PATH = ROOT_DIR / "data" / "processed" / "5leagues_players.json"


def find_col(df: pd.DataFrame, candidates: list[str]) -> str | None:
    for c in candidates:
        if c in df.columns:
            return c
    return None


def get_num_series(df: pd.DataFrame, candidates: list[str], default: float = 0.0) -> pd.Series:
    col = find_col(df, candidates)
    if col is None:
        return pd.Series(np.full(len(df), default, dtype=float), index=df.index)
    return pd.to_numeric(df[col], errors="coerce").fillna(default)


def normalize_score(series: pd.Series, low: int = 55, high: int = 95) -> pd.Series:
    arr = pd.to_numeric(series, errors="coerce").fillna(0.0).to_numpy(dtype=float)
    if len(arr) == 0 or np.all(arr == arr[0]):
        return pd.Series(np.full(len(arr), 70, dtype=int), index=series.index)
    ranks = pd.Series(arr).rank(pct=True).to_numpy()
    scaled = np.round(low + ranks * (high - low)).astype(int)
    return pd.Series(np.clip(scaled, low, high), index=series.index)


def clean_league_name(raw_comp: str) -> str:
    text = str(raw_comp).strip()
    for p in ("eng ", "es ", "de ", "it ", "fr "):
        if text.lower().startswith(p):
            return text[len(p):].strip()
    return text


def simplify_position(raw_pos: str) -> str:
    pos = str(raw_pos).upper().split(",")[0].strip()
    if "GK" in pos:
        return "GK"
    if "DF" in pos or pos in {"CB", "LB", "RB", "WB"}:
        return "DF"
    if "FW" in pos or pos in {"ST", "CF", "LW", "RW"}:
        return "FW"
    return "MF"


def load_transfers() -> dict:
    if not TRANSFERS_PATH.exists():
        return {"move": [], "remove": []}
    with open(TRANSFERS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return {
        "move": data.get("move", []),
        "remove": data.get("remove", []),
    }


def build_dataset() -> None:
    csv_files = sorted(RAW_DIR.glob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"{RAW_DIR} 폴더에 .csv 파일이 없습니다.")

    csv_path = csv_files[0]
    print(f"[INFO] 원본 CSV 로드: {csv_path.name}")
    df = pd.read_csv(csv_path)

    col_player = find_col(df, ["Player", "player", "Name"])
    col_team = find_col(df, ["Squad", "Team", "squad", "team"])
    col_league = find_col(df, ["Comp", "League", "comp", "league"])
    col_pos = find_col(df, ["Pos", "pos", "Position"])
    col_born = find_col(df, ["Born", "born", "Born_stats_playing_time"])

    if not all([col_player, col_team, col_league, col_pos]):
        raise ValueError(
            f"필수 컬럼 누락: Player={col_player}, Team={col_team}, League={col_league}, Pos={col_pos}"
        )

    df = df.dropna(subset=[col_player, col_team, col_league]).copy()

    minutes = get_num_series(df, ["Min", "Min_stats_playing_time"], default=0.0)
    nineties = get_num_series(df, ["90s", "90s_stats_playing_time"], default=0.0)
    nineties = np.where(nineties > 0, nineties, minutes / 90.0)
    denom = np.maximum(nineties, 1.5)

    cmp_pct = get_num_series(df, ["Cmp%", "Cmp%_stats_passing"], default=75.0)
    prgp = get_num_series(df, ["PrgP", "PrgP_stats_passing"], default=0.0) / denom
    prgc = get_num_series(df, ["PrgC", "PrgC_stats_possession"], default=0.0) / denom
    pas_raw = cmp_pct * 0.45 + prgp * 7.5 + prgc * 4.5

    tkl_int = get_num_series(df, ["Tkl+Int", "Tkl+Int_stats_defense"], default=-1.0)
    if (tkl_int < 0).all():
        tkl = get_num_series(df, ["Tkl", "Tkl_stats_defense", "TklW_stats_misc"], default=0.0)
        inter = get_num_series(df, ["Int", "Int_stats_defense", "Int_stats_misc"], default=0.0)
        tkl_int = tkl + inter
    recov = get_num_series(df, ["Recov", "Recov_stats_misc"], default=0.0)
    save_pct = get_num_series(df, ["Save%", "Save%_stats_keeper"], default=0.0)
    def_raw = (tkl_int / denom) * 1.4 + (recov / denom) * 0.5 + (save_pct * 0.12)

    npxg = get_num_series(df, ["npxG", "xG", "npxG_stats_shooting"], default=0.0) / denom
    gls = get_num_series(df, ["Gls", "Gls_stats_shooting"], default=0.0) / denom
    ast = get_num_series(df, ["Ast", "Ast_stats_passing"], default=0.0) / denom
    fin_raw = npxg * 1.2 + gls * 1.0 + ast * 0.6
    crs_p90 = get_num_series(df, ["Crs", "Crs_stats_passing", "Crs_stats_misc"], default=0.0) / denom
    prgc_p90 = prgc  # 이미 위에서 계산된 90분당 전진 드리블

    def classify_sub_pos(row_pos_raw: str, pos_simple: str, crs: float, carry: float) -> str:
        if pos_simple != "DF":
            return pos_simple
        raw_upper = str(row_pos_raw).upper()
        # DF,MF 또는 DF,FW로 등록된 선수는 풀백/윙백
        if "MF" in raw_upper or "FW" in raw_upper:
            return "FB"
        # 90분당 크로스 1.1회 이상이거나 크로스+전진드리블 합산이 높으면 풀백
        if crs >= 1.1 or (crs * 2.0 + carry * 0.6) >= 2.8:
            return "FB"
        return "CB"

   

    df["LeagueClean"] = df[col_league].apply(clean_league_name)
    df["TeamClean"] = df[col_team].astype(str).str.strip()
    df["PlayerClean"] = df[col_player].astype(str).str.strip()
    df["PosSimple"] = df[col_pos].apply(simplify_position)
    df["SubPos"] = [
            classify_sub_pos(r_pos, s_pos, c, p)
            for r_pos, s_pos, c, p in zip(df[col_pos], df["PosSimple"], crs_p90, prgc_p90)
        ]
    df["MinClean"] = minutes.astype(int)
    df["BornKey"] = df[col_born].astype(str).str.strip() if col_born else ""
    df["PlayerKey"] = df["PlayerClean"].str.lower() + "|" + df["BornKey"]

    df["pas"] = normalize_score(pas_raw)
    df["def"] = normalize_score(def_raw)
    df["fin"] = normalize_score(fin_raw)

    # 1) transfers.json 로드
    transfers = load_transfers()
    remove_set = {name.strip().lower() for name in transfers["remove"] if name.strip()}
    move_map = {
        item["player"].strip().lower(): (item["to_league"].strip(), item["to_team"].strip())
        for item in transfers["move"]
        if item.get("player") and item.get("to_league") and item.get("to_team")
    }

    # 2) 방출(remove) 선수 제거
    before_rm = len(df)
    df = df[~df["PlayerClean"].str.lower().isin(remove_set)].copy()
    removed_cnt = before_rm - len(df)

    # 3) 시즌 중 이적 중복 선수 감지 및 정리
    dup_mask = df.duplicated(subset=["PlayerKey"], keep=False)
    dup_players = df[dup_mask]["PlayerClean"].unique().tolist()
    if dup_players:
        print(f"[INFO] 시즌 중 복수 팀 등록(이적 중복) 선수 {len(dup_players)}명 감지:")
        print("       " + ", ".join(dup_players[:15]) + (" ..." if len(dup_players) > 15 else ""))

    # 출전 시간 내림차순 정렬 후 중복 제거 (단, move_map에 지정된 팀은 아래에서 덮어씀)
    df = df.sort_values(by="MinClean", ascending=False).drop_duplicates(subset=["PlayerKey"], keep="first").copy()

    # 4) 수동 이적(move) 반영
    moved_cnt = 0
    for idx, row in df.iterrows():
        key = row["PlayerClean"].lower()
        if key in move_map:
            new_league, new_team = move_map[key]
            df.at[idx, "LeagueClean"] = new_league
            df.at[idx, "TeamClean"] = new_team
            moved_cnt += 1

    # 5) 리그 -> 팀 -> 선수 구조로 JSON 생성
    database: dict[str, dict[str, list[dict]]] = {}
    for (league, team), group in df.groupby(["LeagueClean", "TeamClean"]):
        group_sorted = group.sort_values(by="MinClean", ascending=False).reset_index(drop=True)

        players_list = []
        for idx, row in group_sorted.iterrows():
            players_list.append({
                "name": row["PlayerClean"],
                "number": idx + 1,
                "pos": row["PosSimple"],
                "sub_pos": row["SubPos"],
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
    print(f"       리그: {len(database)}개 / 팀: {total_teams}개 / 최종 선수: {len(df)}명")
    print(f"       중복 제거: {len(dup_players)}명 / 수동 이적: {moved_cnt}명 / 방출 제거: {removed_cnt}명")


if __name__ == "__main__":
    build_dataset()