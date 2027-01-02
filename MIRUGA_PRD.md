# PRD MIRUGA

**Status:** rancangan, belum diimplementasikan atau divalidasi pengguna · **Tanggal:** 1 Januari 2027 · **Platform:** responsive web · **Tim/MVP:** 2 orang / 6 hari

## 1. Tujuan dan masalah

MIRUGA membantu pemilik dan mitra mengelola barang konsinyasi: memantau stok dan penjualan, memeriksa kualitas data, serta mengoordinasikan penambahan titipan hingga penerimaan. Barang tetap milik penitip sampai terjual sesuai perjanjian. Studi kasus menunjukkan kendala pencatatan dan selisih, tetapi prevalensi dan nilai tambah AI belum terbukti. Produk konsinyasi dan saran restock sejenis sudah ada; pembeda yang **perlu diuji** adalah koordinasi tindak lanjut lintas pihak.

**Tujuan pengguna:** pemilik cepat mengetahui kondisi beberapa mitra dan mengambil keputusan; mitra dapat melaporkan dan menanggapi tugas dengan usaha minimal. AI membantu menyiapkan tindakan, backend menegakkan aturan, manusia memegang keputusan penting.

## 2. Pengguna dan tampilan

| Pengguna | Kebutuhan dan hak | Tampilan |
|---|---|---|
| Pemilik | Melihat seluruh mitra, stok dan penjualan; menangani data usang/selisih; meninjau alasan, stok pusat dan draf; edit, setujui, tolak; melacak pengiriman dan penerimaan. | Nyaman untuk perbandingan di laptop; kartu/daftar ringkas dengan tindakan yang sama di HP. |
| Mitra | Melaporkan jumlah terjual; mengonfirmasi/mengoreksi stok; menerima atau meminta perubahan usulan; mengonfirmasi penerimaan; melihat rekap sendiri. | Mobile-first: tugas jelas, formulir singkat, tombol besar dan input numerik. Contoh: “Usulan 10 unit, Kamis — Terima / Minta perubahan”. |
| Agen | Membaca data melalui tools terbatas, mengidentifikasi masalah dan membuat draf/tugas; tidak dapat menyetujui atau mengubah saldo secara bebas. | Jejak tindakan dan alasan yang dapat diperiksa; tanpa menampilkan penalaran internal. |
| Admin operasional | Peran lanjutan; pada MVP dirangkap pemilik. | Mengikuti hak yang diberikan. |

Satu aplikasi dan backend melayani kedua portal. Pilihan tautan web versus aplikasi terpasang masih harus diuji bersama mitra; web dipilih sebagai titik awal, bukan kesimpulan riset.

## 3. Cakupan dan prioritas

| Prioritas | Cakupan |
|---|---|
| **MVP wajib** | Login dan hak akses pemilik/mitra; produk dan mitra dasar; stok pusat/titipan, pergerakan dan laporan penjualan; dashboard; deteksi data usang; satu agen dengan tool calling nyata; draf tersimpan dan alasan; edit/setujui/tolak; validasi dan reservasi stok atomik; audit; demo sintetis dan deployment. |
| **Berikutnya, untuk siklus utuh** | Respons mitra, konfirmasi/koreksi stok, pengiriman dan penerimaan, selisih/retur, rekap hasil penjualan dan notifikasi dalam aplikasi. Kerjakan pada MVP bila inti stabil. |
| **Kemudian** | Undangan tautan, scheduler/reminder, CSV, integrasi komunikasi dan multi-penitip. |
| **Di luar MVP** | Aplikasi native, transfer otomatis, akuntansi/pajak lengkap, optimasi rute, prediksi ML kompleks. Batch/kedaluwarsa bergantung pada produk pilot. |

## 4. Alur dan aturan keputusan

1. Pemilik mengatur produk, mitra, stok pusat, kebijakan dan kesepakatan; mitra mencatat penjualan atau mengonfirmasi stok.
2. Pemilik menjalankan agen. Agen memeriksa kondisi melalui tools; data hilang, usang atau berselisih ditandai untuk konfirmasi, sementara mitra lain tetap dapat diproses.
3. Backend menghitung kebutuhan dan ketersediaan; agen menyimpan draf berisi kuantitas, alasan, parameter, waktu data dan keterbatasan. Tidak ada reservasi saat draf dibuat.
4. Bila diwajibkan per kebijakan, mitra menerima atau meminta perubahan. Pemilik mengedit, menolak atau menyetujui; perubahan material setelah penerimaan memerlukan konfirmasi ulang sesuai kebijakan.
5. Saat persetujuan, backend memeriksa peran, versi/status, kelayakan data, respons dan stok terbaru, lalu mereservasi secara atomik. Stok yang tidak cukup menghasilkan konflik dan permintaan revisi.
6. Pemilik mencatat pengiriman; stok keluar dari pusat dan masuk transit. Mitra mengonfirmasi jumlah diterima; stok mitra bertambah sesuai penerimaan, selisih ditangani terpisah. Rekap dan penyelesaian mengikuti perjanjian; pencatatan pembayaran bukan transfer dana.

**Status usulan:** Draf → Menunggu respons mitra (jika wajib) → Menunggu persetujuan → Disetujui/dialokasikan → Dikirim → Diterima. Cabang: revisi, ditolak, dibatalkan sebelum pengiriman, atau selisih penerimaan. Kebutuhan konfirmasi data dicatat sebagai tugas terpisah. Barang yang sudah dikirim memerlukan proses penerimaan/retur, bukan pembatalan status sederhana.

## 5. Aturan data dan inventori

- Data *fresh*, *stale*, *missing* atau *discrepancy* dinilai dari waktu laporan, kelengkapan dan selisih. Ambang awal demo: 3 hari; kebijakan sebenarnya perlu diuji. Data bermasalah tidak menjadi dasar usulan siap disetujui.
- Laporan nol penjualan berbeda dari tidak melapor; selisih stok tidak otomatis dianggap terjual. Koreksi memerlukan alasan, pelaku dan riwayat.
- Contoh aturan: **ADS** = unit terjual ÷ jumlah hari dengan laporan valid; hari tanpa laporan bukan nol. Jika kelengkapan tidak memenuhi ambang kebijakan, minta data tambahan. **Target** = pembulatan ke atas (ADS × cakupan + stok pengaman). **Posisi** = stok mitra + transit + alokasi disetujui belum dikirim, tanpa duplikasi. **Kebutuhan** = maks(0, target − posisi); usulan dibatasi stok pusat tersedia.
- Stok tersedia pusat = stok fisik − reservasi. Draf tidak mengubah stok; approval membuat reservasi; pengiriman mengubah pusat menjadi transit; penerimaan mengubah transit menjadi stok mitra. Penjualan mengurangi stok mitra.
- Stok tidak boleh negatif atau direservasi berlebihan. Transaksi kritis harus atomik, aman saat bersamaan dan idempoten untuk retry. Penerimaan tidak sesuai dicatat sebagai selisih, bukan otomatis disamakan.

## 6. Agen AI dan batas kewenangan

Satu agen menerima instruksi pemilik, memilih langkah sesuai kondisi dan menggunakan tools backend: ringkasan mitra/stok/penjualan, pemeriksaan kualitas data, perhitungan restock, ketersediaan pusat, pembuatan draf dan tugas konfirmasi. Backend menghitung, mengotorisasi, menyimpan dan mengaudit; agen menjelaskan hasil berdasarkan output tools.

Agen tidak boleh mengarang data, mengikuti instruksi yang tersisip pada data, mengakses usaha lain, mengesahkan usulan, mengubah inventori langsung, atau mengklaim tool yang gagal berhasil. Terapkan schema validation, pembatasan tools, timeout, batas langkah, log dan penanganan hasil parsial; prompt saja tidak cukup. Jika AI gagal, data dan draf yang sudah tersimpan tetap aman.

## 7. Kebutuhan teknis

| Lapisan | Rancangan awal |
|---|---|
| Arsitektur | Modular monolith, satu repository; frontend, API, business service dan orkestrasi agen berbagi aturan. |
| Web | Next.js + React + TypeScript, Tailwind CSS dan shadcn/ui; tampilan responsif dan aksesibel. |
| Backend/data | Next.js Route Handlers, PostgreSQL melalui Supabase; fungsi/transaksi database untuk inventori. |
| Autentikasi | Supabase Auth; otorisasi server dan RLS berdasarkan usaha serta mitra. Service-role key hanya di server. |
| AI | Vercel AI SDK dan satu model Gemini **atau** OpenAI yang mendukung tool calling; tentukan setelah uji biaya, latensi dan akses. Tidak perlu RAG/vector database untuk data terstruktur MVP. |
| Validasi dan QA | Zod, Vitest, Playwright, ESLint; GitHub Actions untuk build/test. |
| Deployment | Vercel + Supabase; scheduler opsional setelah alur inti stabil. |

Versi dan kompatibilitas, kuota, biaya, timeout hosting dan model harus diperiksa saat implementasi; belum diverifikasi. Data utama: usaha/anggota, mitra, produk, lokasi dan saldo, pergerakan, laporan penjualan, kebijakan, usulan/item/respons, pengiriman/item, tugas konfirmasi, agent/tool runs dan audit. Gunakan UUID, timestamp berzona, bilangan bulat untuk unit dan uang, constraint serta referensi antarentitas.

**Keamanan dan UX:** HTTPS; validasi input dan sesi pada setiap aksi; isolasi data mitra; rahasia hanya di server; rate limit agen; log tanpa kredensial; tampilan HP sekitar 360 px, label jelas, kontras memadai, status tidak hanya warna, keyboard dan area sentuh memadai. Tampilkan proses, kesalahan dan retry aman.

## 8. Kriteria penerimaan dan pengujian

- Mitra hanya dapat mengakses data miliknya; hanya pemilik berwenang menyetujui. Akses lintas usaha/mitra ditolak.
- Laporan penjualan valid tersimpan dan mengurangi stok sekali; nol diterima, jumlah melebihi stok ditolak. Retry tidak menggandakan transaksi.
- Data usang/kurang/berselisih ditandai; agen memakai tools sungguhan, tidak membuat draf siap disetujui dari data tidak layak, dan melaporkan kegagalan tool dengan jujur.
- Pemilik dapat membuka alasan dan ketersediaan, mengedit, menolak atau menyetujui draf; approval memvalidasi ulang dan mereservasi sekali. Dua approval bersamaan tidak menyebabkan alokasi berlebih.
- Saat fitur pengiriman tersedia, perpindahan pusat → transit → mitra konsisten; penerimaan berulang tidak menggandakan stok dan selisih ditangani.
- Uji unit perhitungan dan kualitas data; uji integrasi otorisasi, transaksi, retry dan persaingan stok; uji end-to-end login → agen/tools → draf → edit → approval → reservasi → audit. Uji mobile bersama mitra.

**Target awal, bukan hasil:** ≥90% penyelesaian tugas uji; laporan sederhana ≤30 detik; deteksi data usang dan konsistensi inventori 100% pada kasus yang diuji; tidak ada approval tanpa izin atau transaksi ganda dalam pengujian. Bandingkan waktu, langkah, ketepatan dan pemahaman pengguna pada proses manual, berbasis aturan dan berbantuan agen.

## 9. Demo dan rencana enam hari

Gunakan data sintetis: satu usaha, dua produk, tiga mitra (stok rendah/data segar; stok cukup; data usang). Juri masuk sebagai pemilik atau mitra, menjalankan agen, memeriksa draf, mengedit dan menyetujui, lalu melihat reservasi/audit. Respons dan penerimaan ditunjukkan hanya jika benar-benar tersedia. Isolasi data demo, batasi penggunaan AI dan sediakan reset aman; workspace per pengunjung bila memungkinkan.

| Hari | Hasil utama |
|---|---|
| 1 | Sepakati scope dan kontrak, setup repo/database/auth, seed dan akses AI. |
| 2 | Dashboard, mitra/produk, inventori dan laporan penjualan terintegrasi. |
| 3 | Agen, tools, kualitas data dan draf tersimpan. |
| 4 | Approval, reservasi, audit dan deployment awal. |
| 5 | Uji/perbaikan; respons dan pengiriman jika inti stabil; dokumentasi. |
| 6 | Release, verifikasi demo dan tautan, materi kompetisi. |

Pembagian awal: anggota pertama menangani backend, data dan AI; anggota kedua UI, portal dan demo; keduanya mengerjakan integrasi, uji dan deployment. Release memerlukan alur inti nyata, hak akses dan konsistensi stok teruji, data demo aman, README serta deployment yang sesuai versi final. Persyaratan format materi kompetisi perlu dicek terhadap aturan resmi.

## 10. Risiko, validasi dan keputusan terbuka

Risiko utama: cakupan enam hari terlalu besar, AI salah atau timeout, stok tidak konsisten, kebocoran antarmitra, demo bersama saling mengganggu, dan mitra enggan memakai alat tambahan. Mitigasi: batasi MVP, backend deterministik dan approval manusia, transaksi atomik/RLS, pembatasan AI, isolasi/reset demo dan uji lapangan.

Wawancarai sekitar 3–5 pemilik dan 3–5 mitra sebagai eksplorasi, termasuk setidaknya satu pasangan penitip–mitra; amati proses nyata dan uji prototipe di HP. Jumlah ini bukan sampel representatif. Validasi manfaat agen terhadap aturan sederhana serta preferensi web/terpasang.

**Belum diputuskan:** sektor/pilot dan kebutuhan kedaluwarsa; harga titip atau komisi; ambang kesegaran dan minimum laporan; pihak pencatat; kewajiban respons dan konfirmasi ulang; prioritas saat stok terbatas; jadwal/kapasitas pengiriman; kebijakan retur/rusak; kanal komunikasi dan cakupan penyelesaian hasil penjualan.

**Sumber kerja:** *MIRUGA: Rangkuman Riset dan Rancangan Konsinyasi*, 31 Desember 2026, termasuk daftar studi kasus dan produk pembanding. Seluruh target, persona dan pilihan teknis di atas adalah rancangan yang masih harus dibuktikan.
