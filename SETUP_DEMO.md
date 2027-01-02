> **Status proyek saat ini:** migrasi inventori dan kualitas sudah diterapkan di Supabase MIRUGA, dan usaha demo sintetis sudah disiapkan. Jangan ulangi migrasi atau seed pada proyek yang sama. Gunakan langkah berikut hanya untuk menyiapkan proyek baru; baca README untuk alur yang sudah tersedia.

# Setup gratis demo MIRUGA

Panduan ini menyiapkan layanan untuk pengembangan lokal. Dashboard dan persetujuan masih memakai data contoh. Stok, laporan dan draf usulan tersedia pada proyek yang sudah dimigrasikan; fitur lain masih memiliki batas yang dijelaskan di README.

## 1. Buat proyek Supabase

1. Masuk ke https://supabase.com/dashboard, buat organisasi pada paket Free bila belum ada, lalu pilih **New project**.
2. Beri nama proyek, buat kata sandi database yang kuat dan simpan secara pribadi, lalu pilih region terdekat yang tersedia. Tunggu provisioning selesai. Jangan kirim kata sandi database ke chat atau repository.
3. Di dialog **Connect** atau pengaturan API, temukan **Project URL** dan **publishable key**. Publishable key boleh dipakai pada frontend dengan RLS; jangan gunakan secret key, service-role key, atau password database untuk variabel publik.
4. Buka SQL Editor proyek baru, salin seluruh isi `supabase/migrations/20270101000000_foundation.sql`, dan jalankan sekali. Periksa hasil sukses. Migrasi ini untuk proyek baru dan belum diuji pada layanan live; jangan jalankan ulang tanpa memeriksa keadaan database.

## 2. Buat pengguna demo dan membership

1. Buka **Authentication → Users → Add user** dan buat akun email/password untuk pemilik. Jika tersedia, konfirmasi email akun demo melalui opsi administrasi saat pembuatan; jika tidak, ikuti proses konfirmasi yang tersedia. Gunakan kredensial khusus demo, bukan kata sandi pribadi.
2. Salin UUID pengguna dari daftar Authentication → Users. Di SQL Editor, jalankan contoh berikut setelah mengganti UUID dengan UUID pengguna demo. Ini membuat satu usaha dan membership owner secara atomik; jalankan sekali saja.

```sql
with usaha as (
  insert into public.businesses (name) values ('MIRUGA Demo') returning id
)
insert into public.memberships (business_id, user_id, role)
select id, 'GANTI-DENGAN-UUID-PENGGUNA'::uuid, 'owner' from usaha;
```

Catatan: akun mitra dan pembatasan halaman berdasarkan peran belum selesai. Pembuatan pengguna Auth saja belum memberi akses data usaha; membership yang sesuai diperlukan untuk kebijakan RLS. Penyiapan akun mitra akan dilanjutkan setelah portal dan hak aksesnya tersedia.

## 3. Buat kunci Gemini

1. Masuk ke https://aistudio.google.com/api-keys dan buat API key pada project Google yang akan digunakan untuk demo.
2. Periksa bahwa akun/proyek memiliki akses **free tier** untuk `gemini-3.5-flash-lite` dan lihat kuota pada dashboard. Jangan mengaktifkan billing berbayar jika ingin tetap gratis. Kuota dan ketersediaan dapat berbeda menurut akun dan wilayah.
3. Simpan API key secara pribadi di `.env.local`, tidak di chat, source code, atau variabel `NEXT_PUBLIC_`. Gunakan data sintetis untuk demo; periksa ketentuan penyedia sebelum memakai data nyata.

## 4. Konfigurasi dan uji lokal

Dari PowerShell di folder proyek, jika `.env.local` belum ada:

```powershell
Copy-Item .env.example .env.local
```

Buka `.env.local` di editor dan isi nilainya sendiri:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ISI_PUBLISHABLE_KEY
GOOGLE_GENERATIVE_AI_API_KEY=ISI_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.5-flash-lite
```

Jangan bagikan isi file ini. Restart server setelah mengubahnya:

```powershell
npm install
npm run dev
```

Buka http://localhost:3000/login dan masuk dengan akun demo. Uji juga tombol keluar dan kunjungi `/dashboard` tanpa sesi: harus kembali ke login. Jika gagal, periksa URL/key proyek, konfirmasi email, serta status proyek. Jangan menempelkan password atau key ketika meminta bantuan.

Login hanya membuktikan koneksi Auth. Migrasi/RLS, isolasi peran, database inventori, dan tool calling Gemini masih perlu diuji dan diselesaikan secara terpisah.

## Batas paket gratis

Supabase Free memiliki batas penggunaan dan proyek dapat dijeda setelah seminggu tidak aktif. Periksa status sebelum demo. Gemini free tier memiliki batas permintaan dan token yang bergantung pada model, akun dan wilayah; free tier dapat menggunakan konten untuk meningkatkan produk menurut ketentuan Google. Gunakan data sintetis dan pantau kuota. Lihat https://supabase.com/pricing dan https://ai.google.dev/gemini-api/docs/pricing.

**Hasil pemeriksaan akses:** Gemini 2.5 Flash-Lite ditolak untuk akun ini; penggantinya Gemini 3.5 Flash-Lite terhubung. Gemini 3.5 Flash-Lite telah dipilih; uji function calling sintetis berhasil. Jalankan `node scripts/check-services.cjs` untuk menguji koneksi tanpa menampilkan kunci; pemeriksaan Gemini mengirim satu permintaan sintetis.
