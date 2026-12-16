"use client";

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
