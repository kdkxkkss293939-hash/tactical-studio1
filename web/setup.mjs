import fs from "fs";
import path from "path";

const write = (relPath, content) => {
  const full = path.join(process.cwd(), relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  console.log("✅ 생성 완료:", relPath);
};

// 1. 기존 데이터 및 전술 보드 복사
fs.mkdirSync(path.join(process.cwd(), "public/data"), { recursive: true });
if (fs.existsSync("../data/processed/5leagues_players.json")) {
  fs.copyFileSync("../data/processed/5leagues_players.json", "public/data/5leagues_players.json");
}
if (fs.existsSync("../data/team_dna.json")) {
  fs.copyFileSync("../data/team_dna.json", "public/data/team_dna.json");
}
if (fs.existsSync("../index.html")) {
  const html = fs
    .readFileSync("../index.html", "utf8")
    .replaceAll("./data/processed/5leagues_players.json", "/data/5leagues_players.json")
    .replaceAll("./data/team_dna.json", "/data/team_dna.json");
  write("public/studio.html", html);
}

// 2. API 프록시: src/app/api/fixtures/[id]/route.ts
write(
  "src/app/api/fixtures/[id]/route.ts",
  `import { NextResponse } from "next/server";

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
`
);

// 3. 경기 상세 페이지: src/app/fixtures/[id]/page.tsx
write(
  "src/app/fixtures/[id]/page.tsx",
  `"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface PlayerXI {
  number: number;
  name: string;
  pos: string;
  rating: string;
}

interface FixtureData {
  id: string;
  league: string;
  stadium: string;
  status: string;
  home: { name: string; logo: string; score: number; formation: string; xi: PlayerXI[] };
  away: { name: string; logo: string; score: number; formation: string; xi: PlayerXI[] };
  events: { min: string; side: "home" | "away"; type: string; player: string; detail: string }[];
  stats: { label: string; home: string; away: string; homePct: number }[];
  h2h: { date: string; home: string; score: string; away: string }[];
}

export default function FixtureDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "1557523";
  const [data, setData] = useState<FixtureData | null>(null);
  const [tab, setTab] = useState<"summary" | "lineups" | "stats" | "h2h" | "chat">("summary");
  const [pick, setPick] = useState<"home" | "draw" | "away" | null>(null);
  const [comments, setComments] = useState<string[]>([
    "아스널 우측 3각 연계 막으려면 5-4-1 미들 블록이 답인 듯",
    "살리바 퇴장 이후 토트넘 측면 전환 속도가 확 빨라졌네요",
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    fetch("/api/fixtures/" + id)
      .then((r) => r.json())
      .then((d: FixtureData) => setData(d));
  }, [id]);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#070b14] text-slate-300 flex items-center justify-center">
        경기 데이터 불러오는 중...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0b1222] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-black text-emerald-400 text-lg">
            ⚽ Tactical Studio
          </Link>
          <nav className="flex gap-4 text-xs font-bold text-slate-400">
            <Link href="/" className="hover:text-white">🏠 매치센터</Link>
            <Link href="/tactics" className="hover:text-white">🧠 전술 스튜디오</Link>
          </nav>
        </div>
        <span className="text-xs text-slate-400">
          {data.league} · {data.stadium}
        </span>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-5">
        {/* 스코어보드 */}
        <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center gap-2 w-1/3">
              <img src={data.home.logo} alt={data.home.name} className="w-14 h-14 object-contain" />
              <span className="font-extrabold text-base">{data.home.name}</span>
              <span className="text-xs text-sky-400 font-bold">{data.home.formation}</span>
            </div>

            <div className="text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold mb-2">
                {data.status}
              </span>
              <div className="text-4xl font-black tracking-wider">
                {data.home.score} - {data.away.score}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 w-1/3">
              <img src={data.away.logo} alt={data.away.name} className="w-14 h-14 object-contain" />
              <span className="font-extrabold text-base">{data.away.name}</span>
              <span className="text-xs text-rose-400 font-bold">{data.away.formation}</span>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap justify-center gap-3">
            <Link
              href="/tactics"
              className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-sm hover:bg-emerald-400 transition"
            >
              🎯 이 라인업으로 「내가 감독이라면?」 대응 짜기
            </Link>
          </div>
        </section>

        {/* 탭 바 */}
        <div className="grid grid-cols-5 gap-2 bg-[#0f172a] p-1.5 rounded-xl border border-slate-800">
          {[
            { key: "summary", label: "📋 요약" },
            { key: "lineups", label: "👕 라인업" },
            { key: "stats", label: "📊 통계" },
            { key: "h2h", label: "⚔️ 상대전적" },
            { key: "chat", label: "💬 한마디" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={
                "py-2 rounded-lg text-xs sm:text-sm font-bold transition " +
                (tab === t.key ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 요약 탭 */}
        {tab === "summary" && (
          <div className="space-y-4">
            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
              <h2 className="font-bold text-sm text-slate-300">⚡ 매치픽 승부 예측</h2>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { k: "home", label: data.home.name + " 승 (46%)" },
                  { k: "draw", label: "무승부 (19%)" },
                  { k: "away", label: data.away.name + " 승 (35%)" },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    onClick={() => setPick(opt.k as typeof pick)}
                    className={
                      "py-2.5 rounded-lg border text-xs font-bold transition " +
                      (pick === opt.k
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                        : "border-slate-800 bg-[#0a101d] text-slate-300 hover:border-slate-600")
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
              <h2 className="font-bold text-sm text-slate-300">⏱ 주요 이벤트 타임라인</h2>
              {data.events.map((ev, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-lg bg-[#0a101d] border border-slate-800 text-sm gap-3"
                >
                  <span className="font-black text-emerald-400 w-12">{ev.min}</span>
                  <span className="flex-1 font-semibold">
                    {ev.side === "home" ? "🔵" : "🔴"} {ev.player}{" "}
                    <span className="text-slate-400 text-xs">({ev.type})</span>
                  </span>
                  <span className="text-xs text-slate-400 text-right">{ev.detail}</span>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* 라인업 탭 */}
        {tab === "lineups" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { team: data.home, color: "text-sky-400" },
              { team: data.away, color: "text-rose-400" },
            ].map((side, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-2">
                <h3 className={"font-extrabold text-sm mb-3 " + side.color}>
                  {side.team.name} ({side.team.formation})
                </h3>
                {side.team.xi.map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-slate-800/60"
                  >
                    <span>
                      <b className="text-slate-400 mr-2">#{p.number}</b>
                      {p.name} <span className="text-slate-500">({p.pos})</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 font-bold text-emerald-400">
                      {p.rating}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}

        {/* 통계 탭 */}
        {tab === "stats" && (
          <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-4">
            {data.stats.map((s, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-sky-400">{s.home}</span>
                  <span className="text-slate-400">{s.label}</span>
                  <span className="text-rose-400">{s.away}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden flex">
                  <div className="bg-sky-500" style={{ width: s.homePct + "%" }} />
                  <div className="bg-rose-500 flex-1" />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* 상대전적 탭 */}
        {tab === "h2h" && (
          <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
            <h2 className="font-bold text-sm text-slate-300">⚔️ 최근 맞대결 전적</h2>
            {data.h2h.map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg bg-[#0a101d] border border-slate-800 text-sm"
              >
                <span className="text-xs text-slate-500 w-24">{m.date}</span>
                <span className="flex-1 text-right font-bold">{m.home}</span>
                <span className="px-3 font-black text-emerald-400">{m.score}</span>
                <span className="flex-1 text-left font-bold">{m.away}</span>
              </div>
            ))}
          </section>
        )}

        {/* 경기 한마디 탭 */}
        {tab === "chat" && (
          <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && input.trim()) {
                    setComments([input.trim(), ...comments]);
                    setInput("");
                  }
                }}
                placeholder="이 경기 전술이나 응원 한마디를 남겨보세요..."
                className="flex-1 rounded-lg bg-[#0a101d] border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <button
                onClick={() => {
                  if (!input.trim()) return;
                  setComments([input.trim(), ...comments]);
                  setInput("");
                }}
                className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold text-sm"
              >
                등록
              </button>
            </div>
            <div className="space-y-2">
              {comments.map((c, i) => (
                <div key={i} className="p-3 rounded-lg bg-[#0a101d] border border-slate-800 text-sm">
                  {c}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
`
);

// 4. 전술 스튜디오 페이지: src/app/tactics/page.tsx
write(
  "src/app/tactics/page.tsx",
  `import Link from "next/link";

export default function TacticsPage() {
  return (
    <div className="h-screen flex flex-col bg-[#070b14] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0b1222] px-6 py-2.5 flex items-center justify-between">
        <Link href="/" className="font-black text-emerald-400 text-base">
          ⚽ Tactical Studio
        </Link>
        <div className="flex gap-4 text-xs font-bold text-slate-400">
          <Link href="/" className="hover:text-white">🏠 매치센터</Link>
          <Link href="/fixtures/1557523" className="hover:text-white">⚡ LIVE 경기 상세</Link>
        </div>
      </header>
      <iframe src="/studio.html" className="flex-1 w-full border-0" title="Tactical Studio Board" />
    </div>
  );
}
`
);

// 5. 매치센터 홈: src/app/page.tsx
write(
  "src/app/page.tsx",
  `"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PlayerRow {
  name: string;
  pas: number;
  def: number;
  fin: number;
}

const FIXTURES = [
  { id: "1557523", league: "Premier League", home: "Tottenham", away: "Arsenal", status: "LIVE 67' · 2-1", tag: "상대: 3-2-5 하이 프레스" },
  { id: "1557524", league: "La Liga", home: "Real Madrid", away: "Barcelona", status: "오늘 22:15", tag: "상대: 초고라인 오프사이드 트랩" },
  { id: "1557523", league: "Bundesliga", home: "Bayern Munich", away: "Leverkusen", status: "오늘 23:30", tag: "상대: 3-4-2-1 윙백 오버로드" },
];

export default function HomePage() {
  const [leagueFilter, setLeagueFilter] = useState("ALL");
  const [rankings, setRankings] = useState<{ team: string; pas: number; def: number; fin: number }[]>([]);

  useEffect(() => {
    fetch("/data/5leagues_players.json")
      .then((r) => r.json())
      .then((db: Record<string, Record<string, PlayerRow[]>>) => {
        const pl = db["Premier League"] || Object.values(db)[0] || {};
        const rows = Object.entries(pl)
          .map(([team, players]) => {
            const xi = players.slice(0, 11);
            const avg = (k: "pas" | "def" | "fin") =>
              xi.length ? Math.round(xi.reduce((s, p) => s + p[k], 0) / xi.length) : 0;
            return { team, pas: avg("pas"), def: avg("def"), fin: avg("fin") };
          })
          .sort((a, b) => b.pas + b.def + b.fin - (a.pas + a.def + a.fin))
          .slice(0, 8);
        setRankings(rows);
      })
      .catch(() => {});
  }, []);

  const filtered = leagueFilter === "ALL" ? FIXTURES : FIXTURES.filter((f) => f.league === leagueFilter);

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0b1222] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-black text-emerald-400 text-lg">⚽ Tactical Studio</span>
          <nav className="flex gap-4 text-xs font-bold text-slate-300">
            <Link href="/" className="text-white">🏠 매치센터</Link>
            <Link href="/fixtures/1557523" className="hover:text-emerald-400">⚡ 경기 상세</Link>
            <Link href="/tactics" className="hover:text-emerald-400">🧠 전술 스튜디오</Link>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 좌측 리그 사이드바 */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4 space-y-1">
            <h2 className="text-xs font-extrabold text-slate-400 mb-2">🏆 유럽 5대 리그</h2>
            {["ALL", "Premier League", "La Liga", "Bundesliga"].map((lg) => (
              <button
                key={lg}
                onClick={() => setLeagueFilter(lg)}
                className={
                  "w-full text-left px-3 py-2 rounded-lg text-xs font-bold " +
                  (leagueFilter === lg ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white")
                }
              >
                {lg === "ALL" ? "🌐 전체 리그" : lg}
              </button>
            ))}
          </div>
        </aside>

        {/* 중앙 메인 피드 */}
        <main className="lg:col-span-6 space-y-4">
          <section className="rounded-2xl border border-emerald-500/60 bg-gradient-to-br from-[#0d2238] via-[#0f172a] to-[#102a25] p-5 space-y-3">
            <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              🔥 오늘의 「내가 감독이라면?」 챌린지
            </span>
            <h1 className="text-lg font-black">
              아스널의 3-2-5 하이 프레스, 당신이 토트넘 감독이라면 어떻게 막겠습니까?
            </h1>
            <div className="flex gap-2">
              <Link
                href="/fixtures/1557523"
                className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-xs hover:bg-emerald-400"
              >
                ⚡ 경기 상세 보기
              </Link>
              <Link
                href="/tactics"
                className="px-4 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-bold hover:border-emerald-400"
              >
                🧠 전술 보드로 대응 짜기
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-[#0f172a] p-5 space-y-3">
            <h2 className="text-sm font-extrabold">📅 주요 매치업 (클릭 시 경기 상세 이동)</h2>
            {filtered.map((f, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#0a101d] border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="font-extrabold text-sm">
                    {f.home} <span className="text-emerald-400 mx-1.5 text-xs">{f.status}</span> {f.away}
                  </div>
                  <div className="text-[11px] text-rose-300">{f.league} · {f.tag}</div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={"/fixtures/" + f.id}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-bold hover:bg-slate-700"
                  >
                    상세
                  </Link>
                  <Link
                    href="/tactics"
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs font-bold hover:bg-emerald-500 hover:text-slate-950"
                  >
                    🎯 대응
                  </Link>
                </div>
              </div>
            ))}
          </section>
        </main>

        {/* 우측 파워 순위 */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0f172a] p-4">
            <h2 className="text-xs font-extrabold text-slate-300 mb-3">📈 EPL 스쿼드 파워 순위</h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-slate-500 border-b border-slate-800">
                  <th className="py-1 text-left">#</th>
                  <th className="py-1 text-left">팀</th>
                  <th className="py-1 text-right">PAS</th>
                  <th className="py-1 text-right">DEF</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((r, i) => (
                  <tr key={r.team} className="border-b border-slate-800/50">
                    <td className="py-1.5 text-slate-500">{i + 1}</td>
                    <td className="py-1.5 font-bold">{r.team}</td>
                    <td className="py-1.5 text-right text-sky-400">{r.pas}</td>
                    <td className="py-1.5 text-right text-emerald-400">{r.def}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </div>
    </div>
  );
}
`
);

console.log("\\n🎉 모든 파일 생성 완료! 이제 npm run dev 를 실행하세요.");