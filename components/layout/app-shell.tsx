"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Activity, ArrowUpRight, ClipboardCheck, FileText, LayoutDashboard, Menu, ShieldCheck, UsersRound, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mitra", label: "Mitra", icon: UsersRound },
  { href: "/stok", label: "Stok", icon: ClipboardCheck },
  { href: "/laporan-mitra", label: "Laporan mitra", icon: FileText },
  { href: "/hasil-agen", label: "Hasil agen", icon: Activity },
  { href: "/persetujuan", label: "Persetujuan", icon: ClipboardCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }
  const [menuOpen, setMenuOpen] = useState(false);
  if (pathname === "/login") return <>{children}</>;

  return <div className="min-h-screen bg-[#f8f8f5] lg:flex">
    <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Lewati ke konten</a>
    {menuOpen && <button type="button" aria-label="Tutup navigasi" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-[#102c24]/40 lg:hidden" />}
    <aside id="navigasi-utama" aria-label="Navigasi utama" className={cn("fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-[#e8ece8] bg-white px-5 py-7 transition-[transform,visibility] lg:visible lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", menuOpen ? "visible translate-x-0" : "invisible -translate-x-full")}>
      <div className="flex items-center justify-between px-2">
        <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5" aria-label="MIRUGA, ke dashboard"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#246b55] text-white"><ShieldCheck size={22} /></span><span className="text-[19px] font-bold tracking-tight text-[#153c35]">MIRUGA<span className="text-[#75a78d]">.</span></span></Link>
        <button className="rounded-lg p-2 text-[#59756a] lg:hidden" aria-label="Tutup navigasi" onClick={() => setMenuOpen(false)}><X size={20} /></button>
      </div>
      <p className="mb-3 mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9baaa1]">Menu utama</p>
      <nav aria-label="Menu utama" className="space-y-1.5">{navigation.map(({ href, label, icon: Icon }) => { const active = pathname === href || pathname.startsWith(`${href}/`); return <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors", active ? "bg-[#eaf3ed] text-[#246b55]" : "text-[#71847a] hover:bg-[#f5f8f5] hover:text-[#246b55]")}><Icon size={19} strokeWidth={active ? 2.2 : 1.8} />{label}{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#36856a]" />}</Link>; })}</nav>
      <div className="mt-auto rounded-2xl bg-[#eff5ef] p-4"><div className="flex items-start justify-between"><span className="rounded-lg bg-white p-2 text-[#428269]"><ShieldCheck size={18}/></span><ArrowUpRight size={16} className="text-[#8ca497]" /></div><p className="mt-4 text-sm font-semibold text-[#284c3d]">Kerja lebih tenang.</p><p className="mt-1 text-xs leading-5 text-[#789084]">Semua yang penting, dalam satu tempat.</p></div>
      <div className="mt-6 flex items-center gap-3 border-t border-[#edf0ed] px-1 pt-5"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6eee5] text-sm font-bold text-[#47745c]">AD</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#294a3c]">Admin Pemilik</p><button type="button" onClick={signOut} className="text-xs text-[#56806a] underline-offset-2 hover:underline">Keluar</button></div></div>
    </aside>
    <div className="min-w-0 flex-1"><header className="flex h-20 items-center justify-between border-b border-[#e9ede9] bg-white/80 px-5 sm:px-8 lg:px-10"><div className="flex items-center gap-3"><button type="button" aria-label="Buka navigasi" aria-controls="navigasi-utama" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-[#315d49] lg:hidden"><Menu size={22}/></button><div><p className="text-xs text-[#98a89e]">Ruang kerja</p><p className="mt-0.5 text-sm font-semibold text-[#2d4e40]">Pemilik <span className="mx-1 text-[#b3c0b7]">/</span> {navigation.find(item => pathname.startsWith(item.href))?.label ?? "Ringkasan"}</p></div></div><div className="flex items-center gap-2 rounded-full border border-[#e5eee7] bg-[#f6faf6] px-3 py-2 text-xs font-medium text-[#57856c]"><span className="h-1.5 w-1.5 rounded-full bg-[#5fa879]"/> Data demo</div></header><main id="konten" tabIndex={-1} className="mx-auto max-w-[1500px] px-5 py-8 outline-none sm:px-8 lg:px-10 lg:py-10">{children}</main></div>
  </div>;
}


