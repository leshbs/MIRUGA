"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { partnerReports, partners, partnerSlug } from "@/lib/data";
import { useApprovals } from "@/lib/approvals-store";

export default function MitraPage() {
  const { items } = useApprovals();
  const [query, setQuery] = useState("");
  const filtered = partners.filter((name) => name.toLowerCase().includes(query.toLowerCase().trim()));

  return (
    <div className="space-y-6"><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Halaman ini masih menggunakan data contoh dan belum terhubung ke data backend.</p>
      <div><h1 className="text-3xl font-semibold tracking-tight">Mitra</h1><p className="mt-2 text-sm text-[#788a82]">Pilih mitra untuk melihat laporan, hasil agen, dan pengajuannya.</p></div>
      <Input type="search" aria-label="Cari mitra" placeholder="Cari nama mitra..." value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-sm" />
      <Card className="divide-y divide-[#eef1ee]">
        {filtered.map((name) => {
          const reports = partnerReports.filter((r) => r.partner === name).length;
          const pending = items.filter((a) => a.partner === name && a.status === "Menunggu").length;
          return <Link key={name} href={`/mitra/${partnerSlug(name)}`} className="flex flex-wrap items-center justify-between gap-2 p-5 hover:bg-[#f5f8f5]"><span className="font-semibold">{name}</span><span className="text-sm text-[#788a82]">{reports} laporan, {pending} menunggu persetujuan</span></Link>;
        })}
        {!filtered.length && <p className="p-5 text-sm text-[#788a82]">Tidak ada mitra dengan nama itu. Coba kata kunci lain.</p>}
      </Card>
    </div>
  );
}
