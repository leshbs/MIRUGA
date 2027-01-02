"use client";

import { useState } from "react";
import { ChevronDown, FileText, Search } from "lucide-react";
import { partnerReports, statusStyles } from "@/lib/report-data";

const pageSize = 4;

export default function LaporanMitraPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Semua status");
  const [period, setPeriod] = useState("Semua periode");
  const [page, setPage] = useState(1);
  const filtered = partnerReports.filter((report) => {
    const matchesQuery = `${report.partner} ${report.id} ${report.category}`.toLowerCase().includes(query.toLowerCase().trim());
    return matchesQuery && (status === "Semua status" || report.status === status) && (period === "Semua periode" || report.period === period);
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-7">
      <div><p className="mb-2 text-sm font-medium text-[#668075]">Kemitraan / Laporan mitra</p><h1 className="text-3xl font-semibold tracking-tight text-[#153c35]">Laporan mitra</h1><p className="mt-2 text-sm text-[#788a82]">Pantau dan kelola laporan yang dikirimkan oleh mitra Anda.</p></div>

      <section aria-label="Ringkasan laporan" className="grid gap-4 sm:grid-cols-3">
        {[{label: "Total laporan", value: partnerReports.length, text: "Semua laporan mitra"}, {label: "Dalam tinjauan", value: partnerReports.filter(r => r.status === "Dalam tinjauan").length, text: "Menunggu peninjauan"}, {label: "Selesai", value: partnerReports.filter(r => r.status === "Selesai").length, text: "Laporan telah ditinjau"}].map(item => <div key={item.label} className="rounded-2xl border border-[#e8ece8] bg-white p-5"><p className="text-sm text-[#788a82]">{item.label}</p><p className="mt-3 text-3xl font-semibold text-[#153c35]">{item.value}</p><p className="mt-2 text-xs text-[#91a098]">{item.text}</p></div>)}
      </section>

      <section className="rounded-2xl border border-[#e8ece8] bg-white p-5 sm:p-6"><div><h2 className="text-lg font-semibold text-[#153c35]">Daftar laporan</h2><p className="mt-1 text-sm text-[#91a098]">Temukan dan tinjau laporan mitra Anda.</p></div>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div className="relative"><Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a098]" /><label htmlFor="report-search" className="sr-only">Cari laporan</label><input id="report-search" type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Cari mitra atau ID laporan..." className="h-11 w-full rounded-xl border border-[#e5ebe6] bg-white pl-10 pr-3 text-sm text-[#294d41] outline-none placeholder:text-[#a3b0a8] focus-visible:ring-2 focus-visible:ring-[#4d9876]" /></div>
          <div><label htmlFor="report-status" className="sr-only">Filter status</label><select id="report-status" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="h-11 w-full rounded-xl border border-[#e5ebe6] bg-white px-3 text-sm text-[#526d60] focus-visible:outline-2 focus-visible:outline-[#4d9876]"><option>Semua status</option><option>Selesai</option><option>Dalam tinjauan</option><option>Perlu perhatian</option></select></div>
          <div><label htmlFor="report-period" className="sr-only">Filter periode</label><select id="report-period" value={period} onChange={e => { setPeriod(e.target.value); setPage(1); }} className="h-11 w-full rounded-xl border border-[#e5ebe6] bg-white px-3 text-sm text-[#526d60] focus-visible:outline-2 focus-visible:outline-[#4d9876]"><option>Semua periode</option><option>Oktober 2024</option><option>September 2024</option></select></div>
        </div>
        <p className="sr-only" aria-live="polite">{filtered.length} laporan ditemukan.</p>
        <div className="mt-5 divide-y divide-[#eef1ee] border-y border-[#eef1ee]">
          {visible.length ? visible.map(report => <details key={report.id} className="group py-1"><summary className="flex cursor-pointer list-none flex-wrap items-center gap-4 rounded-lg py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4d9876] [&::-webkit-details-marker]:hidden"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eff6f1] text-[#56836e]"><FileText size={19} aria-hidden="true" /></span><span className="min-w-[12rem] flex-1"><span className="block text-sm font-semibold text-[#294d41]">{report.partner}</span><span className="mt-1 block text-xs text-[#91a098]">{report.id} · {report.category}</span></span><span className="hidden text-sm text-[#788a82] sm:block">{report.period}</span><span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[report.status]}`}>{report.status}</span><ChevronDown size={17} aria-hidden="true" className="text-[#91a098] transition-transform group-open:rotate-180" /></summary><div className="mb-4 ml-0 rounded-xl bg-[#f8faf7] p-4 text-sm sm:ml-14"><p className="font-semibold text-[#294d41]">Detail laporan</p><p className="mt-2 leading-6 text-[#71877a]">{report.summary}</p><dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3"><div><dt className="text-[#91a098]">Tanggal masuk</dt><dd className="mt-1 font-medium text-[#426052]">{report.date}</dd></div><div><dt className="text-[#91a098]">Periode</dt><dd className="mt-1 font-medium text-[#426052]">{report.period}</dd></div><div><dt className="text-[#91a098]">Skor tinjauan</dt><dd className="mt-1 font-medium text-[#426052]">{report.score} / 100</dd></div></dl></div></details>) : <div className="py-12 text-center"><p className="font-medium text-[#426052]">Tidak ada laporan ditemukan</p><p className="mt-1 text-sm text-[#91a098]">Coba ubah kata kunci atau filter Anda.</p></div>}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm"><p className="text-[#91a098]">Menampilkan {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} dari {filtered.length} laporan</p><div className="flex items-center gap-2"><button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-lg border border-[#e5ebe6] px-3 py-2 text-[#526d60] hover:bg-[#f5f8f5] disabled:cursor-not-allowed disabled:opacity-40">Sebelumnya</button><span className="px-2 text-[#526d60]">{currentPage} / {totalPages}</span><button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} className="rounded-lg border border-[#e5ebe6] px-3 py-2 text-[#526d60] hover:bg-[#f5f8f5] disabled:cursor-not-allowed disabled:opacity-40">Berikutnya</button></div></div>
      </section>
    </div>
  );
}
