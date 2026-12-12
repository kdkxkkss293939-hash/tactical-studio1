import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_CSV_PATH = ROOT_DIR / "data" / "raw" / "players_raw.csv"
OUTPUT_JSON_PATH = ROOT_DIR / "data" / "processed" / "5leagues_players.json"


def normalize_score(series: pd.Series, low: int = 55, high: int = 95) -> pd.Series:
    """NumPy 백분위 기반으로 원본 스탯을 55~95 점수로 정규화합니다."""
    arr = pd.to_numeric(series, errors="coerce").fillna(0.0).to_numpy(dtype=float)
    if np.all(arr == arr[0]):
        return pd.Series(np.full(len(arr), 70, dtype=int), index=series.index)
    ranks = pd.Series(arr).rank(pct=True).to_numpy()
    scaled = np.round(low + ranks * (high - low)).astype(int)
    return pd.Series(np.clip(scaled, low, high), index=series.index)


def simplify_position(raw_pos: str) -> str:
    """FBref/Kaggle 포지션 표기(DF,MF 등)를 GK/DF/MF/FW 중 하나로 단순화합니다."""
    pos = str(raw_pos).upper().split(",")[0].strip()
    if "GK" in pos:
        return "GK"
    if "DF" in pos or pos in {"CB", "LB", "RB", "WB"}:
        return "DF"
    if "FW" in pos or pos in {"ST", "CF", "LW", "RW"}:
        return "FW"
    return "MF"


def create_sample_dataframe() -> pd.DataFrame:
    """원본 CSV가 없을 때 파이프라인 테스트용 5대 리그 샘플 데이터를 생성합니다."""
    rng = np.random.default_rng(42)
    sample_teams = {
        "Premier League": ["Tottenham", "Arsenal", "Manchester City", "Liverpool"],
        "La Liga": ["Real Madrid", "Barcelona", "Atletico Madrid"],
        "Bundesliga": ["Bayern Munich", "Bayer Leverkusen", "Dortmund"],
        "Serie A": ["Inter", "AC Milan", "Napoli"],
        "Ligue 1": ["PSG", "Marseille", "Monaco"],
    }
    pos_template = [
        ("GK", 1), ("DF", 2), ("DF", 4), ("DF", 5), ("DF", 3),
        ("MF", 6), ("MF", 8), ("MF", 10),
        ("FW", 7), ("FW", 9), ("FW", 11),
        ("GK", 13), ("DF", 15), ("MF", 16), ("FW", 19),
    ]

    rows = []
    for league, teams in sample_teams.items():
        for team in teams:
            for idx, (pos, num) in enumerate(pos_template):
                is_starter = idx < 11
                minutes = int(rng.integers(1400, 2900) if is_starter else rng.integers(300, 1200))
                rows.append({
                    "League": league,
                    "Team": team,
                    "Player": f"{team} {pos}{num}",
                    "Number": num,
                    "Pos": pos,
                    "Min": minutes,
                    "PassCmpPct": float(rng.uniform(74, 92)),
                    "ProgPasses90": float(rng.uniform(2.0, 8.5) if pos != "GK" else rng.uniform(0.5, 2.5)),
                    "TklInt90": float(rng.uniform(2.5, 6.0) if pos in {"DF", "MF"} else rng.uniform(0.3, 2.0)),
                    "npxG90": float(rng.uniform(0.25, 0.75) if pos == "FW" else rng.uniform(0.02, 0.25)),
                })
    return pd.DataFrame(rows)


def build_dataset() -> None:
    if RAW_CSV_PATH.exists():
        print(f"[INFO] 원본 CSV 로드: {RAW_CSV_PATH}")
        df = pd.read_csv(RAW_CSV_PATH)
    else:
        print("[INFO] data/raw/players_raw.csv가 없어 5대 리그 테스트 샘플로 생성합니다.")
        df = create_sample_dataframe()

    # 필수 컬럼 기본값 보정
    df["PosSimple"] = df["Pos"].apply(simplify_position)
    df["Min"] = pd.to_numeric(df["Min"], errors="coerce").fillna(0)

    # PAS / DEF / FIN 정규화 (NumPy·Pandas)
    pas_raw = df["PassCmpPct"] * 0.5 + df["ProgPasses90"] * 8.0
    def_raw = df["TklInt90"]
    fin_raw = df["npxG90"]

    df["pas"] = normalize_score(pas_raw)
    df["def"] = normalize_score(def_raw)
    df["fin"] = normalize_score(fin_raw)

    # 리그 -> 팀 -> 선수 구조로 JSON 생성
    database = {}
    for (league, team), group in df.groupby(["League", "Team"]):
        group_sorted = group.sort_values(by="Min", ascending=False).reset_index(drop=True)

        # 포지션 비율을 고려해 출전 시간 상위 11명을 선발로 지정
        players_list = []
        for idx, row in group_sorted.iterrows():
            players_list.append({
                "name": str(row["Player"]),
                "number": int(row["Number"]) if "Number" in row and pd.notna(row["Number"]) else idx + 1,
                "pos": row["PosSimple"],
                "minutes": int(row["Min"]),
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