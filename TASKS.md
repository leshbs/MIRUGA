# Rencana kerja MIRUGA — front-end dan back-end

**Acuan operasional:** daftar ini untuk dua orang selama enam hari, termasuk integrasi, uji dan materi. Gunakan bersama `MIRUGA_PRD.md`, `BACKEND_CONTRACT.md`, dan riset konsinyasi yang dilampirkan. `to-do.md` menyimpan rincian materi kompetisi; jadwal dan pembagian tugas di bawah menjadi acuan terbaru. Spesifikasi kompetisi pada dokumen lama perlu dicocokkan dengan aturan resmi.

**Status:** semua kotak di bawah adalah pekerjaan yang masih perlu diselesaikan atau dibuktikan, bukan pernyataan bahwa seluruh kode harus dibuat dari awal. README melaporkan sebagian fitur sudah ada: login, API stok/penjualan, pemeriksaan agen, draf, keputusan dan audit; dashboard serta daftar/profil mitra masih memakai contoh. Agen saat ini memakai satu tool pemeriksaan terbatas, bukan seluruh tools konseptual dalam kontrak. Periksa kode dan hasil uji sebelum menandai selesai. Daftar front-end lama mencatat beberapa tampilan dan perubahan UI sebagai selesai; itu tidak membuktikan integrasi backend.

## Prioritas dan batas

- **P0 — wajib:** akses pemilik/mitra, data produk/mitra dan stok/penjualan dasar, dashboard, kualitas data, agen dengan tool calling nyata, draf tersimpan dan alasan, edit/tolak/setujui, validasi ulang dan reservasi atomik, audit, demo sintetis serta deployment.
- **P1 — bila P0 stabil:** respons mitra, konfirmasi/koreksi stok, pengiriman dan penerimaan, selisih/retur sederhana, rekap dan notifikasi dalam aplikasi. Tidak memblokir P0.
- **P2 — kemudian:** scheduler/reminder, CSV dan integrasi eksternal. Transfer otomatis dan akuntansi lengkap di luar MVP. Jangan mengklaim scheduler, fitur atau manfaat yang belum terbukti.

Barang adalah titipan; selisih bukan otomatis penjualan dan tidak melapor berbeda dari laporan nol. Agen hanya menyiapkan tindakan: pemilik berwenang mengambil keputusan, backend menjaga perhitungan, izin dan transaksi. Kebijakan respons mitra, sektor pilot dan parameter operasional masih perlu divalidasi; demo memakai asumsi yang diberi label.

## Cara bekerja paralel

1. **BE** memiliki migrasi, layanan, API, otorisasi dan agen; **FE** memiliki halaman, komponen, aksesibilitas dan integrasi klien. Pemilik file lintas lapisan menyepakati perubahan bersama; keduanya menguji alur. FE memimpin materi, BE menyediakan dan memeriksa isi teknis.
2. Pada awal hari 1, sepakati contoh respons, status, error, versi dan idempotensi berdasarkan kontrak. Cocokkan dengan route dan skema yang benar-benar ada; catat perbedaan dan pemilik penyelesaiannya. `BACKEND_CONTRACT.md` adalah rancangan konseptual, bukan bukti setiap endpoint tersedia. Perubahan kontrak diumumkan segera dan contoh diperbarui bersama.
3. FE memakai adapter dan fixture sintetis sesuai kontrak untuk mengerjakan UI, loading, kosong, error, konflik dan retry tanpa menunggu API. BE memakai fixture/permintaan API dan uji database tanpa menunggu UI. Fixture harus jelas bertanda demo, tidak menyamar sebagai data live; jangan mengubah inventori nyata lewat mock.
4. Integrasikan tiap irisan segera saat endpoint dan tampilan siap; ganti adapter per fitur, jangan menunggu semua fitur. Integrasi dilakukan bersama pada akhir hari, dengan catatan blocker, pemilik dan waktu tindak lanjut. Jika satu pihak terblokir, lanjutkan irisan atau uji independen berikutnya.
5. **Selesai** berarti kriteria fitur terpenuhi dengan backend nyata, error dan hak akses diuji, serta hasil dicatat. Mock/UI saja belum selesai. Tidak perlu menunggu data lapangan untuk mengerjakan demo sintetis; hipotesis tetap perlu diuji.

## Backlog P0 per pemilik

| ID | Pemilik dan tugas | Kriteria selesai / titik integrasi |
|---|---|---|
| K0 | Bersama: inventarisasi implementasi dan putuskan kontrak minimum | Cocokkan API aktual, payload/status, transisi, versi, error 401/403/404/409/422 dan kunci idempotensi dengan kontrak; catat gap. Pilih asumsi demo dan zona waktu. |
| B1 | BE: auth, isolasi usaha/mitra dan data dasar | Sesi serta otorisasi server/RLS berlaku pada setiap aksi; mitra hanya melihat miliknya, pemilik usaha sendiri. Produk/mitra dan saldo awal tersedia aman; uji akses silang. |
| F1 | FE: login, navigasi dan tampilan menurut peran | Login nyata, mitra tidak ditawari aksi pemilik; layar responsif 360 px, label, keyboard, loading/error. Uji juga larangan di server melalui B1. |
| B2 | BE: saldo dan laporan penjualan | Laporan nol valid, jumlah berlebih ditolak, transaksi stok/pergerakan atomik dan retry aman; hari tanpa laporan tidak menjadi nol. API menyediakan data sesuai hak. |
| F2 | FE: stok, produk/mitra, dashboard dan laporan | Hubungkan data nyata sesuai peran; formulir angka, nol, validasi dan respons konflik jelas. Dashboard/daftar/profil yang masih contoh diganti atau diberi label demo. |
| B3 | BE: kualitas data dan perhitungan | Fresh/stale/missing/discrepancy sesuai data yang tersedia; jangan mengarang deteksi selisih. ADS, kelengkapan, posisi termasuk alokasi/transit tanpa duplikasi, stok tersedia dan snapshot sesuai kebijakan. Data tak layak tidak siap disetujui; proses mitra lain berlanjut. |
| F3 | FE: kualitas data dan hasil agen | Tampilkan waktu data, alasan/parameter, data kurang atau usang, hasil parsial dan kegagalan; jangan menampilkan proses internal model atau mengaku pekerjaan gagal berhasil. |
| B4 | BE: agen dan draf tersimpan | Tool calling sungguhan dengan batas waktu/langkah, validasi input, otorisasi dan log; backend menghitung, agen tidak mengesahkan/mengubah stok. Draf menyimpan dasar dan keterbatasan tanpa reservasi. Evaluasi gap antara satu tool aktual dan perilaku adaptif PRD; buktikan tindak lanjut sesuai kondisi, bukan hanya label agen. |
| F4 | FE: jalankan agen dan tinjau draf | Jalankan pemeriksaan nyata; tampilkan status/run, alasan, stok dan keterbatasan; sediakan keadaan kuota habis, timeout, hasil parsial dan retry aman. |
| B5 | BE: edit, tolak, setujui, reservasi dan audit | Hanya pemilik; validasi status/versi, kualitas dan stok terkini, cadangan serta alasan override sesuai kontrak. Reservasi dan audit atomik; konflik, retry dan approval bersamaan tidak menggandakan/kelebihan alokasi. Pembatalan yang tersedia melepas reservasi sekali. |
| F5 | FE: keputusan pemilik dan riwayat | Edit, tolak dan setujui dengan versi terkini; tampilkan alasan, ketersediaan, kebutuhan alasan override dan konflik beserta cara memuat ulang. Perlihatkan status, reservasi dan audit dari backend. |
| Q0 | Bersama: integrasi dan release | Jalankan login → laporan → agen/tools → draf → edit → approval → reservasi → audit dengan data nyata sintetis; uji otorisasi, stok, retry, persaingan, error model dan mobile. Deploy versi teruji, cek akses demo dari browser/perangkat lain, README dan reset aman. |

## Jadwal paralel dan titik temu

Hari adalah urutan kerja, bukan klaim bahwa proyek dimulai dari nol. Sesuaikan sisa waktu setelah inventarisasi; jika terlambat, lindungi P0 dan pindahkan P1/P2, bukan melewati uji izin atau transaksi.

| Hari | BE | FE | Titik temu / hasil |
|---|---|---|---|
| 1 | K0, periksa B1/B2, siapkan fixture dan uji database terisolasi | K0, audit F1/F2, adapter dan fixture UI; mulai kerangka proposal | Sepakati kontrak dan gap aktual; kedua jalur dapat berjalan tanpa layanan lain siap. |
| 2 | Selesaikan B1/B2 dan API dasar | Selesaikan F1/F2 dengan fixture lalu sambung endpoint yang siap | Irisan login → data → laporan; uji hak dan laporan nol/retry. |
| 3 | B3/B4: kualitas, perhitungan, tool dan draf | F3/F4: status kualitas dan agen, mulai integrasi; siapkan diagram | Irisan agen → hasil parsial/draf tersimpan; cek data usang dan mitra lain. |
| 4 | B5: keputusan, transaksi, audit dan uji persaingan | F5: edit/keputusan, konflik, audit; sambung API | Alur P0 ujung ke ujung; deployment awal dan daftar kegagalan bersama. |
| 5 | Perbaiki izin/transaksi/agen; bantu materi teknis | Perbaiki integrasi/mobile; susun proposal, poster dan skenario video | Uji penerimaan bersama dan deployment; hanya ambil P1 bila P0 stabil dan waktu cukup. |
| 6 | Bekukan versi, verifikasi deployment dan demo, cek kode/rahasia | Rekam demo nyata, finalisasi materi, periksa tautan | Keduanya menjalankan Q0, membandingkan materi dengan fitur aktual dan memeriksa persyaratan resmi. |

## P1 dan validasi riset

- [ ] **BE/FE:** respons mitra dan aturan konfirmasi ulang setelah perubahan material; sepakati apakah respons wajib sebelum menambahkan transisi.
- [ ] **BE/FE:** pengiriman pusat → transit dan penerimaan mitra idempoten; jumlah berbeda ditandai sebagai selisih, dengan audit. Tambahkan retur/koreksi serta rekap hanya sesuai kebijakan yang disepakati.
- [ ] **Bersama:** wawancarai sekitar 3–5 pemilik dan 3–5 mitra bila dapat diakses, termasuk satu pasangan penitip–mitra; amati proses dan uji pada HP. Ini eksplorasi, bukan sampel representatif.
- [ ] **Bersama:** bandingkan proses manual, aturan sederhana dan agen bila memungkinkan; catat waktu, keberhasilan, data usang, edit/tolak dan beban mitra. Manfaat AI, angka dampak dan keunikan pasar tetap hipotesis sampai didukung bukti.

## Pemeriksaan akhir

- [ ] Bukti uji P0, termasuk akses lintas usaha/mitra, penjualan nol/berlebih, data tidak layak, konflik versi, approval bersamaan dan retry tercatat.
- [ ] Data dan akun demo sintetis terisolasi; tidak ada rahasia di repository atau materi; reset tidak mengganggu pengguna lain.
- [ ] README dan materi menyebut fitur nyata, keterbatasan, versi dan alur deployment yang sesuai. Jangan menyajikan respons mitra, penerimaan atau scheduler sebagai selesai jika belum diuji.
- [ ] Periksa kembali aturan resmi kompetisi, format, tenggat dan akses tautan; gunakan checklist serta rincian materi dalam `to-do.md` setelah diverifikasi.
