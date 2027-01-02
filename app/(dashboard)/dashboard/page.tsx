import Link from "next/link";
import { ArrowRight, ArrowUpRight, ClipboardCheck, FileText, Sparkles, UsersRound } from "lucide-react";
import { partnerReports, statusStyles } from "@/lib/report-data";

const metrics = [
  { label: "Total mitra", value: "24", change: "+3 bulan ini", icon: UsersRound, color: "bg-[#e9f3ed] text-[#34765b]" },
  { label: "Laporan masuk", value: "18", change: "+12% dari bulan lalu", icon: FileText, color: "bg-[#eef2fb] text-[#637db2]" },
  { label: "Hasil agen", value: "12", change: "4 analisis baru", icon: Sparkles, color: "bg-[#f3eefb] text-[#8767aa]" },
  { label: "Menunggu persetujuan", value: "3", change: "Perlu ditinjau", icon: ClipboardCheck, color: "bg-[#fff5e7] text-[#b58035]" },
];
const bars = [38, 55, 46, 68, 60, 82];

export default function DashboardPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="mb-2 text-sm font-medium text-[#668075]">Ringkasan / Dashboard</p><h1 className="text-3xl font-semibold tracking-tight text-[#153c35]">Selamat datang kembali 👋</h1><p className="mt-2 text-sm text-[#788a82]">Pantau perkembangan dan aktivitas kemitraan Anda di sini.</p></div>
        <span className="rounded-xl border border-[#e8ece8] bg-white px-4 py-2.5 text-sm font-medium text-[#527067]">Oktober 2024</span>
      </div>

      <section aria-label="Ringkasan kemitraan" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({label, value, change, icon: Icon, color}) => <div key={label} className="rounded-2xl border border-[#e8ece8] bg-white p-5"><div className="flex items-start justify-between"><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon size={21} aria-hidden="true" /></span><ArrowUpRight size={17} className="text-[#b8c6be]" aria-hidden="true" /></div><p className="mt-5 text-sm text-[#788a82]">{label}</p><p className="mt-1 text-3xl font-semibold tracking-tight text-[#153c35]">{value}</p><p className="mt-3 text-xs font-medium text-[#719285]">{change}</p></div>)}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#153c35]">Aktivitas laporan</h2><p className="mt-1 text-sm text-[#91a098]">Laporan masuk dalam enam bulan terakhir</p></div><span className="rounded-lg bg-[#f6f8f5] px-3 py-1.5 text-xs font-medium text-[#6b8074]">6 bulan terakhir</span></div><div className="mt-8 flex items-end justify-between gap-3 border-b border-[#edf1ed] px-2" aria-label="Grafik laporan masuk: Mei 8, Juni 12, Juli 10, Agustus 15, September 13, Oktober 18"><div className="sr-only">Laporan masuk meningkat dari 8 pada Mei menjadi 18 pada Oktober.</div>{bars.map((height, i) => <div key={i} className="flex h-44 flex-1 items-end justify-center"><div style={{height: `${height}%`}} className={`w-full max-w-12 rounded-t-lg ${i === 5 ? "bg-[#2c765d]" : "bg-[#dcece3]"}`} /></div>)}</div><div className="mt-3 flex justify-between px-2 text-xs text-[#91a098]">{["Mei", "Jun", "Jul", "Agu", "Sep", "Okt"].map(m => <span key={m} className="flex-1 text-center">{m}</span>)}</div></section>
        <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold text-[#153c35]">Perlu perhatian</h2><p className="mt-1 text-sm text-[#91a098]">Hal yang membutuhkan tindakan Anda</p></div><span className="rounded-full bg-[#fff5e7] px-2.5 py-1 text-xs font-medium text-[#b58035]">3 tertunda</span></div><div className="mt-7 space-y-3"><div className="rounded-xl bg-[#f8faf7] p-4"><p className="text-sm font-semibold text-[#264c40]">Persetujuan menunggu</p><p className="mt-1 text-sm leading-6 text-[#819187]">Ada 3 pengajuan yang siap untuk Anda tinjau.</p><Link href="/persetujuan" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#287456] hover:underline">Tinjau pengajuan <ArrowRight size={15} /></Link></div><div className="rounded-xl bg-[#f8faf7] p-4"><p className="text-sm font-semibold text-[#264c40]">Laporan perlu dilengkapi</p><p className="mt-1 text-sm leading-6 text-[#819187]">1 laporan mitra memerlukan perhatian lebih lanjut.</p><Link href="/laporan-mitra" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#287456] hover:underline">Lihat laporan <ArrowRight size={15} /></Link></div></div></section>
      </div>

      <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#153c35]">Laporan terbaru</h2><p className="mt-1 text-sm text-[#91a098]">Pembaruan terbaru dari mitra Anda</p></div><Link href="/laporan-mitra" className="inline-flex items-center gap-1 text-sm font-semibold text-[#287456] hover:underline">Lihat semua <ArrowRight size={15} /></Link></div><div className="mt-4 divide-y divide-[#eef1ee]">{partnerReports.slice(0, 3).map(report => <div key={report.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1f6f2] text-[#56836e]"><FileText size={18} /></span><div><p className="text-sm font-semibold text-[#294d41]">{report.partner}</p><p className="mt-1 text-xs text-[#91a098]">{report.category} · {report.date}</p></div></div><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[report.status]}`}>{report.status}</span></div>)}</div></section>
    </div>
  );
}

