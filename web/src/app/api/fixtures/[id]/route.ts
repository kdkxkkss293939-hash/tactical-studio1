import { NextResponse } from "next/server";

interface FixturePayload {
  id: string;
  source: string;
  league: string;
  stadium: string;
  status: string;
  home: {
    name: string;
    logo: string;
    score: number;
    formation: string;
    xi: { number: number; name: string; pos: string; rating: string }[];
  };
  away: {
    name: string;
    logo: string;
    score: number;
    formation: string;
    xi: { number: number; name: string; pos: string; rating: string }[];
  };
  events: { min: string; side: "home" | "away"; type: string; player: string; detail: string }[];
  stats: { label: string; home: string; away: string; homePct: number }[];
  h2h: { date: string; home: string; score: string; away: string }[];
}

const MOCK_DB: Record<string, FixturePayload> = {
  "1557523": {
    id: "1557523",
    source: "mock",
    league: "Premier League · 16R",
    stadium: "Tottenham Hotspur Stadium",
    status: "LIVE 67'",
    home: {
      name: "Tottenham",
      logo: "https://media.api-sports.io/football/teams/47.png",
      score: 2,
      formation: "4-3-3",
      xi: [
        { number: 1, name: "G. Vicario", pos: "GK", rating: "7.2" },
        { number: 23, name: "Pedro Porro", pos: "RB", rating: "7.4" },
        { number: 17, name: "C. Romero", pos: "CB", rating: "7.1" },
        { number: 37, name: "M. van de Ven", pos: "CB", rating: "7.6" },
        { number: 13, name: "D. Udogie", pos: "LB", rating: "7.0" },
        { number: 30, name: "R. Bentancur", pos: "DM", rating: "7.3" },
        { number: 29, name: "P. Sarr", pos: "CM", rating: "7.1" },
        { number: 10, name: "J. Maddison", pos: "AM", rating: "8.1" },
        { number: 21, name: "D. Kulusevski", pos: "RW", rating: "7.8" },
        { number: 19, name: "D. Solanke", pos: "ST", rating: "7.9" },
        { number: 22, name: "B. Johnson", pos: "LW", rating: "7.4" },
      ],
    },
    away: {
      name: "Arsenal",
      logo: "https://media.api-sports.io/football/teams/42.png",
      score: 1,
      formation: "4-2-3-1",
      xi: [
        { number: 22, name: "David Raya", pos: "GK", rating: "6.9" },
        { number: 4, name: "Ben White", pos: "RB", rating: "6.8" },
        { number: 2, name: "W. Saliba", pos: "CB", rating: "5.4" },
        { number: 6, name: "Gabriel", pos: "CB", rating: "7.0" },
        { number: 33, name: "R. Calafiori", pos: "LB", rating: "6.7" },
        { number: 41, name: "Declan Rice", pos: "DM", rating: "7.2" },
        { number: 36, name: "M. Zubimendi", pos: "DM", rating: "7.1" },
        { number: 7, name: "Bukayo Saka", pos: "RW", rating: "7.6" },
        { number: 8, name: "M. Ødegaard", pos: "AM", rating: "7.3" },
        { number: 11, name: "G. Martinelli", pos: "LW", rating: "6.8" },
        { number: 29, name: "Kai Havertz", pos: "ST", rating: "7.0" },
      ],
    },
    events: [
      { min: "24'", side: "home", type: "Goal", player: "D. Solanke", detail: "Maddison 어시스트 · 하프스페이스 침투" },
      { min: "53'", side: "away", type: "Goal", player: "Bukayo Saka", detail: "코너킥 세컨드볼 왼발 마무리" },
      { min: "61'", side: "home", type: "Goal", player: "D. Kulusevski", detail: "우측 측면 전환 후 컷백 역전골" },
      { min: "67'", side: "away", type: "Red Card", player: "W. Saliba", detail: "역습 저지 반칙 다이렉트 퇴장" },
    ],
    stats: [
      { label: "점유율", home: "52%", away: "48%", homePct: 52 },
      { label: "기대득점 (xG)", home: "1.84", away: "1.12", homePct: 62 },
      { label: "슈팅 (유효)", home: "13 (6)", away: "9 (4)", homePct: 59 },
      { label: "패스 성공률", home: "87%", away: "85%", homePct: 51 },
      { label: "코너킥", home: "5", away: "6", homePct: 45 },
    ],
    h2h: [
      { date: "2026-04-12", home: "Arsenal", score: "2 - 1", away: "Tottenham" },
      { date: "2025-11-23", home: "Tottenham", score: "1 - 1", away: "Arsenal" },
      { date: "2025-01-15", home: "Arsenal", score: "2 - 1", away: "Tottenham" },
    ],
  },
  "1557524": {
    id: "1557524",
    source: "mock",
    league: "La Liga · 17R",
    stadium: "Santiago Bernabéu",
    status: "오늘 22:15",
    home: {
      name: "Real Madrid",
      logo: "https://media.api-sports.io/football/teams/541.png",
      score: 0,
      formation: "4-3-3",
      xi: [
        { number: 1, name: "T. Courtois", pos: "GK", rating: "-" },
        { number: 2, name: "Carvajal", pos: "RB", rating: "-" },
        { number: 3, name: "Éder Militão", pos: "CB", rating: "-" },
        { number: 22, name: "A. Rüdiger", pos: "CB", rating: "-" },
        { number: 23, name: "F. Mendy", pos: "LB", rating: "-" },
        { number: 14, name: "A. Tchouaméni", pos: "DM", rating: "-" },
        { number: 8, name: "F. Valverde", pos: "CM", rating: "-" },
        { number: 5, name: "J. Bellingham", pos: "CM", rating: "-" },
        { number: 11, name: "Rodrygo", pos: "RW", rating: "-" },
        { number: 9, name: "K. Mbappé", pos: "ST", rating: "-" },
        { number: 7, name: "Vinícius Jr", pos: "LW", rating: "-" },
      ],
    },
    away: {
      name: "Barcelona",
      logo: "https://media.api-sports.io/football/teams/529.png",
      score: 0,
      formation: "4-2-3-1",
      xi: [
        { number: 1, name: "M. ter Stegen", pos: "GK", rating: "-" },
        { number: 23, name: "J. Koundé", pos: "RB", rating: "-" },
        { number: 2, name: "Pau Cubarsí", pos: "CB", rating: "-" },
        { number: 5, name: "I. Martínez", pos: "CB", rating: "-" },
        { number: 3, name: "A. Balde", pos: "LB", rating: "-" },
        { number: 21, name: "F. de Jong", pos: "DM", rating: "-" },
        { number: 8, name: "Pedri", pos: "DM", rating: "-" },
        { number: 19, name: "Lamine Yamal", pos: "RW", rating: "-" },
        { number: 20, name: "Dani Olmo", pos: "AM", rating: "-" },
        { number: 11, name: "Raphinha", pos: "LW", rating: "-" },
        { number: 9, name: "R. Lewandowski", pos: "ST", rating: "-" },
      ],
    },
    events: [
      { min: "예정", side: "home", type: "Info", player: "킥오프 전", detail: "공식 선발 라인업 발표 대기 중" },
    ],
    stats: [
      { label: "시즌 평균 점유율", home: "59%", away: "66%", homePct: 47 },
      { label: "경기당 기대득점", home: "2.15", away: "2.31", homePct: 48 },
      { label: "패스 성공률", home: "89%", away: "90%", homePct: 50 },
    ],
    h2h: [
      { date: "2026-05-10", home: "Barcelona", score: "3 - 2", away: "Real Madrid" },
      { date: "2025-10-26", home: "Real Madrid", score: "2 - 2", away: "Barcelona" },
    ],
  },
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const fallback = MOCK_DB[id] || { ...MOCK_DB["1557523"], id };
  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return NextResponse.json(fallback);
  }

  try {
    const headers = { "x-apisports-key": apiKey };
    const [fixRes, lineRes, statRes] = await Promise.all([
      fetch("https://v3.football.api-sports.io/fixtures?id=" + id, { headers, next: { revalidate: 30 } }),
      fetch("https://v3.football.api-sports.io/fixtures/lineups?fixture=" + id, { headers, next: { revalidate: 300 } }),
      fetch("https://v3.football.api-sports.io/fixtures/statistics?fixture=" + id, { headers, next: { revalidate: 30 } }),
    ]);
    const fix = (await fixRes.json()).response?.[0];
    if (!fix) return NextResponse.json(fallback);

    const lines = (await lineRes.json()).response || [];
    const statsRaw = (await statRes.json()).response || [];

    return NextResponse.json({
      id,
      source: "api-football",
      league: fix.league.name + " · " + fix.league.round,
      stadium: fix.fixture.venue?.name || "-",
      status: fix.fixture.status.short + " " + (fix.fixture.status.elapsed ?? "") + "'",
      home: {
        name: fix.teams.home.name,
        logo: fix.teams.home.logo,
        score: fix.goals.home ?? 0,
        formation: lines[0]?.formation || "4-3-3",
        xi: (lines[0]?.startXI || []).map((p: { player: { number: number; name: string; pos: string } }) => ({
          number: p.player.number,
          name: p.player.name,
          pos: p.player.pos,
          rating: "-",
        })),
      },
      away: {
        name: fix.teams.away.name,
        logo: fix.teams.away.logo,
        score: fix.goals.away ?? 0,
        formation: lines[1]?.formation || "4-2-3-1",
        xi: (lines[1]?.startXI || []).map((p: { player: { number: number; name: string; pos: string } }) => ({
          number: p.player.number,
          name: p.player.name,
          pos: p.player.pos,
          rating: "-",
        })),
      },
      events: (fix.events || []).map((e: { time: { elapsed: number }; team: { id: number }; type: string; player: { name: string }; detail: string }) => ({
        min: e.time.elapsed + "'",
        side: e.team.id === fix.teams.home.id ? "home" : "away",
        type: e.type,
        player: e.player.name,
        detail: e.detail,
      })),
      stats: (statsRaw[0]?.statistics || []).slice(0, 6).map((s: { type: string; value: string | number | null }, idx: number) => ({
        label: s.type,
        home: String(s.value ?? 0),
        away: String(statsRaw[1]?.statistics?.[idx]?.value ?? 0),
        homePct: 50,
      })),
      h2h: fallback.h2h,
    });
  } catch {
    return NextResponse.json(fallback);
  }
}
