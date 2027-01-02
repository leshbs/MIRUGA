"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!String(data.get("email")).trim() || !String(data.get("password")).trim()) {
      setError("Isi email dan kata sandi untuk melanjutkan.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { error: authError } = await createClient().auth.signInWithPassword({ email: String(data.get("email")).trim(), password: String(data.get("password")) });
      if (authError) { setError("Email atau kata sandi tidak valid, atau layanan belum tersedia."); setLoading(false); return; }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Layanan autentikasi belum dikonfigurasi atau tidak tersedia.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] lg:grid lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#173f35] p-12 text-white lg:flex xl:p-16">
        <div className="flex items-center gap-2 text-xl font-bold tracking-tight"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d2f36b] text-[#173f35]"><ShieldCheck size={21} /></span> MIRUGA</div>
        <div className="relative z-10 max-w-lg"><span className="mb-6 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs font-medium tracking-wide text-[#d2f36b]">RUANG KERJA PEMILIK</span><h1 className="text-5xl font-semibold leading-[1.15] tracking-tight">Kelola kemitraan dengan lebih tenang.</h1><p className="mt-5 max-w-md text-base leading-7 text-white/70">Pantau laporan, tinjau hasil agen, dan ambil keputusan penting dalam satu tempat.</p></div>
        <p className="relative z-10 text-sm text-white/50">© 2027 MIRUGA. Bersama menjaga pertumbuhan.</p>
        <div aria-hidden="true" className="absolute -bottom-40 -right-24 h-[480px] w-[480px] rounded-full border border-white/10 shadow-[0_0_0_70px_rgba(255,255,255,0.025),0_0_0_140px_rgba(255,255,255,0.025)]" />
      </section>
      <section className="flex min-h-screen items-center justify-center px-6 py-12"><div className="w-full max-w-[400px]">
        <div className="mb-12 flex items-center gap-2 text-xl font-bold text-[#173f35] lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d2f36b]"><ShieldCheck size={21} /></span>MIRUGA</div>
        <p className="mb-3 text-sm font-semibold text-[#668b38]">SELAMAT DATANG</p><h2 className="text-3xl font-semibold tracking-tight text-[#1d3029]">Masuk ke akun Anda</h2><p className="mt-2 text-sm leading-6 text-[#718078]">Kelola bisnis dan kemitraan Anda dalam satu tempat.</p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div><label htmlFor="email" className="mb-2 block text-sm font-medium text-[#263d33]">Email</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="nama@email.com" className="h-12 w-full rounded-xl border border-[#dfe5df] bg-white px-4 text-sm outline-none focus:border-[#48765d] focus:ring-2 focus:ring-[#bcd9a1]" /></div>
          <div><label htmlFor="password" className="mb-2 block text-sm font-medium text-[#263d33]">Kata sandi</label><div className="relative"><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Masukkan kata sandi" className="h-12 w-full rounded-xl border border-[#dfe5df] bg-white px-4 pr-12 text-sm outline-none focus:border-[#48765d] focus:ring-2 focus:ring-[#bcd9a1]" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute inset-y-0 right-0 px-4 text-[#718078] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#48765d]">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#234d3d] text-sm font-semibold text-white transition hover:bg-[#173f35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234d3d] disabled:opacity-60">{loading ? "Memuat..." : "Masuk"}<ArrowRight size={16} /></button>
        </form>
        <p className="mt-6 rounded-xl bg-[#edf3e8] p-4 text-sm leading-6 text-[#526d56]">Masuk menggunakan akun yang disiapkan untuk proyek. Data dashboard masih berupa data contoh.</p>
      </div></section>
    </main>
  );
}

