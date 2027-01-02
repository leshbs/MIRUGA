"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, ClipboardCheck, FileText, Sparkles, UsersRound } from "lucide-react";
import { dateValue, partnerReports, partners, results, statusStyles, type ReportStatus } from "@/lib/data";
import { useApprovals } from "@/lib/approvals-store";

export default function DashboardPage() {
  const { items } = useApprovals();
  const pending = items.filter((item) => item.status === "Menunggu").length;
  const metrics = [
    { label: "Total mitra", value: partners.length, change: "Mitra dalam data demo", icon: UsersRound, color: "bg-[#e9f3ed] text-[#34765b]" },
    { label: "Laporan masuk", value: partnerReports.length, change: "Semua periode", icon: FileText, color: "bg-[#eef2fb] text-[#637db2]" },
    { label: "Hasil agen", value: results.length, change: `${results.filter((r) => r.status === "Perlu ditinjau").length} perlu ditinjau`, icon: Sparkles, color: "bg-[#f3eefb] text-[#8767aa]" },
    { label: "Menunggu persetujuan", value: pending, change: pending ? "Perlu ditinjau" : "Semua sudah ditinjau", icon: ClipboardCheck, color: "bg-[#fff5e7] text-[#b58035]" },
  ];
  const inbox = [
    ...items.filter((a) => a.status === "Menunggu").map((a) => ({ id: a.id, title: a.title, partner: a.partner, date: a.date, href: "/persetujuan", kind: "Persetujuan" })),
    ...results.filter((r) => r.status === "Perlu ditinjau").map((r) => ({ id: r.id, title: r.title, partner: r.partner, date: r.date, href: "/hasil-agen", kind: "Hasil agen" })),
    ...partnerReports.filter((r) => r.status === "Perlu perhatian").map((r) => ({ id: r.id, title: `Laporan ${r.category.toLowerCase()}`, partner: r.partner, date: r.date, href: "/laporan-mitra", kind: "Laporan" })),
  ].sort((a, b) => dateValue(a.date) - dateValue(b.date));
  const statuses: ReportStatus[] = ["Selesai", "Dalam tinjauan", "Perlu perhatian"];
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
        <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><h2 className="text-lg font-semibold text-[#153c35]">Status laporan</h2><p className="mt-1 text-sm text-[#91a098]">{partnerReports.length} laporan dari mitra Anda</p><ul className="mt-8 space-y-5">{statuses.map((status) => { const count = partnerReports.filter((report) => report.status === status).length; return <li key={status}><div className="flex justify-between text-sm"><span>{status}</span><span className="font-semibold">{count}</span></div><div aria-hidden="true" className="mt-2 h-3 rounded-full bg-[#edf2ee]"><div className="h-full rounded-full bg-[#2c765d]" style={{ width: `${(count / partnerReports.length) * 100}%` }} /></div></li>; })}</ul></section>
        <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><h2 className="text-lg font-semibold text-[#153c35]">Perlu tindakan</h2><p className="mt-1 text-sm text-[#91a098]">{inbox.length} hal, dari yang paling lama</p>{inbox.length ? <ul className="mt-4 divide-y divide-[#eef1ee]">{inbox.map((item) => <li key={item.id}><Link href={item.href} className="block rounded-lg py-3 hover:bg-[#f8faf7]"><span className="block text-sm font-semibold">{item.title}</span><span className="mt-1 block text-xs text-[#788a82]">{item.kind}, {item.partner}, {item.date}</span></Link></li>)}</ul> : <p className="mt-4 text-sm text-[#788a82]">Semua sudah ditangani.</p>}</section>
      </div>

      <section className="rounded-2xl border border-[#e8ece8] bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#153c35]">Laporan terbaru</h2><p className="mt-1 text-sm text-[#91a098]">Pembaruan terbaru dari mitra Anda</p></div><Link href="/laporan-mitra" className="inline-flex items-center gap-1 text-sm font-semibold text-[#287456] hover:underline">Lihat semua <ArrowRight size={15} /></Link></div><div className="mt-4 divide-y divide-[#eef1ee]">{partnerReports.slice(0, 3).map(report => <div key={report.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1f6f2] text-[#56836e]"><FileText size={18} /></span><div><p className="text-sm font-semibold text-[#294d41]">{report.partner}</p><p className="mt-1 text-xs text-[#91a098]">{report.category} · {report.date}</p></div></div><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[report.status]}`}>{report.status}</span></div>)}</div></section>
    </div>
  );
}

