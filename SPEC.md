# SPEC.md — Tactical Studio 개발 명세

## 1. 화면 구성
- **상단 바:** 리그 선택(5대 리그) → 홈/원정 팀 선택, 포메이션 프리셋, 모드 전환(작전 보드 / 빌드업 시뮬레이션)
- **중앙 피치:** 5레인 오버레이, 선수 드래그 앤 드롭, 드로잉 툴(패스·침투·드리블·공간 강조), 프레임 애니메이션 재생
- **우측 패널:** 팀 조직력 게이지(공격·중원·수비), 선택 선수 실효 스탯 및 벤치 교체, 패스/슈팅 확률 계산기, 프레임별 "왜?" 메모

## 2. 데이터 구조
- `data/processed/5leagues_players.json`
  - 리그별 → 팀별 → 선수 배열 (`name`, `number`, `pos`, `role`, `is_starter`, `pas`, `def`, `fin`)
- `data/processed/5leagues_teams.csv`
  - 팀별 최근 경기 지표 (`team`, `league`, `possession`, `ppda`, `xg`, `xga`, `set_piece_conceded`)

## 3. 능력치 변환 규칙 (Python / Pandas·NumPy)
- 모든 수치 계산과 정규화는 LLM이 아닌 Python 코드로 수행한다.
- 원본 90분당 경기 지표를 50~95 스케일로 정규화하여 `PAS`, `DEF`, `FIN` 산출
  - `PAS`: 패스 성공률, 전진 패스, 키패스 가중 평균
  - `DEF`: 태클+인터셉트, 경합 승률, 클리어링 가중 평균
  - `FIN`: npxG/90, 유효슈팅 비율, 박스 안 터치 가중 평균

## 4. 확장 도구 및 권한 (AI 에이전트 연동 시)
| 도구 이름 | 역할 | 권한 |
| :--- | :--- | :--- |
| `search_tactics_docs` | 전술 교본/포메이션 상성 문서 검색 (RAG) | 자동 |
| `analyze_opponent` | 상대 팀 CSV 지표 분석 (Pandas·NumPy) | 자동 |
| `filter_available_squad` | 부상/체력 조건 기반 가용 선수 필터링 | 자동 |
| `simulate_tactical_fit` | 선발 11인 전술 적합도 수치 계산 | 자동 |
| `draw_tactical_chart` | 팀 지표 및 전술 비교 차트 생성 | 자동 |
- 권한 표에 없는 도구는 실행을 차단한다.
- 에이전트 실행 한도는 최대 10단계로 제한한다.