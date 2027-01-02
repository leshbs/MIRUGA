"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { partnerReports, partners, partnerSlug, results } from "@/lib/data";
import { useApprovals } from "@/lib/approvals-store";

export default function ProfilMitraPage() {
  const { slug } = useParams<{ slug: string }>();
  const { items } = useApprovals();
  const name = partners.find((partner) => partnerSlug(partner) === slug);
  if (!name) notFound();

  const sections = [
    { title: "Laporan", href: "/laporan-mitra", rows: partnerReports.filter((r) => r.partner === name).map((r) => ({ id: r.id, title: `${r.category}, ${r.period}`, date: r.date, status: r.status })) },
    { title: "Hasil agen", href: "/hasil-agen", rows: results.filter((r) => r.partner === name) },
    { title: "Persetujuan", href: "/persetujuan", rows: items.filter((a) => a.partner === name) },
  ];

  return (
    <div className="space-y-6"><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Halaman ini masih menggunakan data contoh dan belum terhubung ke data backend.</p>
      <div><Link href="/mitra" className="text-sm font-semibold text-[#246b55] hover:underline">Kembali ke daftar mitra</Link><h1 className="mt-3 text-3xl font-semibold tracking-tight">{name}</h1></div>
      {sections.map((section) => (
        <Card key={section.title} className="p-5">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{section.title}</h2><Link href={section.href} className="text-sm font-semibold text-[#246b55] hover:underline">Buka halaman</Link></div>
          {section.rows.length ? <ul className="mt-2 divide-y divide-[#eef1ee]">{section.rows.map((row) => <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><div><p className="text-sm font-medium">{row.title}</p><p className="text-xs text-[#788a82]">{row.id}, {row.date}</p></div><Badge>{row.status}</Badge></li>)}</ul> : <p className="mt-3 text-sm text-[#788a82]">Belum ada data.</p>}
        </Card>
      ))}
    </div>
  );
}
