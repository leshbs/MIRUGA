# MIRUGA

Prototipe konsinyasi Next.js dan Supabase dengan data demo sintetis. Login memakai Supabase Auth; stok, laporan penjualan, pemeriksaan agen, draf, keputusan dan audit memakai database. Dashboard serta halaman daftar dan profil mitra masih berisi data contoh.

## Jalankan

1. `npm install`.
2. Salin `.env.example` ke `.env.local` dan isi URL, publishable key Supabase, serta key Gemini. Jangan menaruh rahasia di repository.
3. Untuk database baru, jalankan migrasi `20270101000000_foundation.sql` lalu `20270102000000_inventory.sql` dan `20270103000000_quality.sql` sekali sesuai urutan. Pada proyek MIRUGA saat ini ketiga migrasi sudah diterapkan lewat SQL, sehingga **jangan jalankan ulang**. Penerapan lewat SQL belum tercatat otomatis pada tabel riwayat migrasi CLI; jangan gunakan `supabase db push` sampai riwayat tersebut direkonsiliasi.
4. `npm run dev`; masuk melalui `/login`. Satu akun yang sudah terkonfirmasi terhubung sebagai pemilik usaha demo sintetis. Data awal mencakup satu produk dan dua mitra: lima laporan valid untuk satu mitra dan satu mitra tanpa laporan.
5. Buka Stok atau Laporan penjualan, lalu Hasil agen → Jalankan pemeriksaan → Persetujuan. Agen menyimpan draf jika data layak; persetujuan menambah reservasi. Pemeriksaan berikutnya menampilkan draf aktif yang sudah ada beserta snapshot perhitungan awal.

Panduan pengaturan: `SETUP_DEMO.md`. Pemeriksaan akses eksternal: `node scripts/check-services.cjs`. Pengujian SQL sintetis pada database PostgreSQL uji yang memiliki schema auth dan migrasi: `supabase/test_inventory.sql` (transaksi rollback). `supabase/smoke_rollback.sql` adalah smoke test untuk data demo yang ada dan juga rollback. `supabase/seed_demo_once.sql` menolak berjalan kecuali tepat satu pengguna terkonfirmasi dan belum ada usaha.

## Batas saat ini

- Demo satu usaha per akun; tanggal bisnis memakai Asia/Jakarta. Belum ada UI pengelolaan produk, mitra, kebijakan atau koreksi laporan, pengiriman, penerimaan, dan tugas konfirmasi.
- Agen memanggil satu tool pemeriksaan terbatas; backend menghitung dan menyimpan satu draf per mitra/produk. Model tidak menyetujui atau mengubah saldo. Stok selisih belum memiliki alur konfirmasi dan tidak dapat dideteksi otomatis dari saldo saja.
- Pembatasan agen satu menit hanya per proses, bukan pembatasan terdistribusi. Run yang terputus mungkin tetap berstatus running. UI stok hanya untuk pemilik; mitra dapat melihat saldo yang diizinkan, tetapi fitur pengaturan saldo menolak perannya di server.
- RLS diuji pada dua usaha dan peran mitra dalam database lokal; persaingan dua persetujuan dan retry laporan paralel juga diuji. Uji ini belum membuktikan seluruh skenario keamanan atau ketahanan deployment; lakukan pengujian lanjutan sebelum memakai data nyata atau membuka akses publik. Data dan keputusan demo bukan bukti kesiapan produksi.
- Model `gemini-3.5-flash-lite` berhasil diuji dengan function calling sintetis. Periksa kuota aktif di AI Studio; free tier dapat menggunakan data untuk peningkatan produk, jadi gunakan data sintetis.

## Uji database terisolasi

`tests/db/bootstrap.sql`, `fixtures.sql`, `isolation.sql`, dan `concurrency.py` ditujukan hanya untuk database PostgreSQL lokal kosong dan sementara; fixture dan uji paralel menulis serta mengubah data. Jangan jalankan pada Supabase atau database pengguna. Uji memakai `psql` pada `127.0.0.1:55439`, schema auth tiruan, dan migrasi dalam urutan nama. Jalankan bootstrap, semua migrasi, fixtures, isolation, lalu concurrency. Isolasi mensimulasikan identitas lewat `request.jwt.claim.sub`; pengujian ini tidak menggantikan pengujian RLS dan sesi pada layanan yang terpasang.
