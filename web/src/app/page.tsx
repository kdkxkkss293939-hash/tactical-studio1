"use client";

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
