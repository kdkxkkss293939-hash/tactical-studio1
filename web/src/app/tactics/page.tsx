import Link from "next/link";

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
