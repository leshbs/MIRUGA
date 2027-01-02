> **Pembaruan rencana kerja:** Gunakan [TASKS.md](TASKS.md) sebagai acuan terbaru untuk prioritas, pembagian front-end/back-end, status, ketergantungan, dan jadwal. Dokumen ini dipertahankan sebagai referensi awal materi kompetisi; jadwal dan pembagian di bawah bersifat historis jika berbeda. Format, tenggat, dan persyaratan kompetisi di sini perlu diverifikasi terhadap aturan resmi.

Bisa. Untuk dua orang dalam enam hari, saya sarankan targetnya adalah **satu alur konsinyasi yang benar-benar berjalan dari awal sampai akhir**, lalu gunakan alur tersebut sebagai dasar proposal, poster, dan video.

Rencana ini mengikuti rancangan MIRUGA yang sudah kita susun: pemilik usaha dan mitra mengelola **barang titipan**, bukan pembelian putus. Agen AI membantu memeriksa data dan menyusun usulan, sedangkan keputusan penting tetap dilakukan manusia.

Saya mengasumsikan keduanya dapat bekerja sekitar **7–8 jam efektif per hari**, memiliki kemampuan teknis dasar, dan waktu enam hari mencakup pembuatan seluruh berkas kompetisi. Jika kemampuan atau waktu kerja lebih terbatas, cakupan perlu diperkecil sejak hari pertama.

## 1. Target hasil akhir

Pada akhir hari keenam, tim memiliki:

1. **Aplikasi web yang aktif**, bisa dibuka juri menggunakan akun demo.
2. **Repository GitHub publik** yang sesuai dengan versi aplikasi terpasang.
3. **Proposal PDF** sesuai format, termasuk 3–6 tangkapan layar aplikasi yang benar-benar berjalan.
4. **Poster** 1080 × 1350 piksel.
5. **Video demonstrasi** 90 detik–3 menit, satu rekaman layar berkelanjutan.
6. **Daftar tautan dan kredensial demo** yang sudah diuji dari perangkat atau browser lain.

### Alur utama yang harus berhasil

> Pemilik meminta agen memeriksa kondisi titipan → agen memanggil tools untuk membaca data → sistem menandai data usang dan menghitung usulan untuk data yang layak → draf tersimpan → pemilik meninjau atau mengubah jumlah → pemilik menyetujui → sistem memvalidasi stok dan mencatat tindakan serta riwayatnya.

Jika waktu memungkinkan, tambahkan respons mitra dan konfirmasi penerimaan sebagai kelanjutan alur. Jangan menyatakan fitur tersebut sudah tersedia di proposal atau video jika belum berfungsi.

## 2. Pembagian tugas dua orang

Keduanya tetap perlu memahami keseluruhan alur agar dapat saling membantu saat ada hambatan.

| Tanggung jawab | Anggota 1 — Backend & AI | Anggota 2 — Frontend & Dokumentasi |
|---|---|---|
| Fokus teknis | Database, autentikasi, aturan bisnis, tool calling, deployment backend | Antarmuka web, integrasi API, pengalaman pengguna, deployment frontend |
| Materi kompetisi | Rancangan teknis, penjelasan agen, pemeriksaan kode dan repository | Proposal, diagram awal, poster, tangkapan layar, penyuntingan video |
| Pengujian | Validasi stok, hak akses, approval, dan pencatatan | Pengujian alur pengguna, tampilan, akses akun demo, dan kesesuaian berkas |
| Tanggung jawab bersama | Menentukan cakupan, mengintegrasikan sistem, uji end-to-end, dan memeriksa seluruh pengumpulan | Menentukan cakupan, mengintegrasikan sistem, uji end-to-end, dan memeriksa seluruh pengumpulan |

**Catatan:** Anggota 2 memang memegang lebih banyak dokumen, jadi Anggota 1 perlu menyediakan bahan teknis dan membantu pemeriksaan proposal. Pekerjaan dokumentasi dimulai sejak hari pertama, bukan seluruhnya ditumpuk di hari keenam.

## 3. Cakupan MVP yang realistis

Batasi produk pada **satu jenis usaha contoh** dan sejumlah kecil data sintetis, misalnya produk makanan kemasan tahan lama yang dititipkan ke tiga mitra.

| Prioritas | Fitur | Hasil yang harus terlihat |
|---|---|---|
| Wajib | Login dan dua peran | Pemilik dan mitra masuk dengan akun demo; akses mitra dibatasi ke datanya. |
| Wajib | Data titipan dan penjualan | Pemilik melihat stok pusat dan stok per mitra; mitra dapat melaporkan data sederhana. |
| Wajib | Pemeriksaan kualitas data | Data yang sudah melewati batas waktu ditandai dan tidak dianggap pasti. |
| Wajib | Agen AI dengan tool calling | Agen benar-benar memanggil tools backend untuk membaca data dan menyiapkan tindak lanjut. |
| Wajib | Draf usulan dan persetujuan | Draf tersimpan, dapat diedit pemilik, dan hanya dapat disetujui oleh pemilik. |
| Wajib | Validasi dan riwayat | Sistem memeriksa ulang stok saat persetujuan dan menyimpan status serta tindakan penting. |
| Jika inti stabil | Respons mitra | Mitra menerima atau meminta perubahan atas usulan. |
| Jika inti stabil | Pengiriman dan penerimaan | Pemilik mencatat pengiriman, mitra mengonfirmasi penerimaan, dan saldo diperbarui sekali. |
| Setelah kompetisi | Scheduler, notifikasi eksternal, rekap lanjutan, retur kompleks | Dicatat sebagai rencana pengembangan, kecuali memang berhasil dibangun dan diuji. |

**Batas penting:** pemeriksaan data yang dimulai setelah pemilik menekan tombol dapat didemonstrasikan sebagai bantuan agen, tetapi jangan diklaim sebagai pemeriksaan otomatis terjadwal jika scheduler belum dibuat. Usahakan agen dapat **memilih tindak lanjut sesuai kondisi**, misalnya menandai data usang atau melanjutkan penyusunan draf untuk mitra yang datanya memadai.

## 4. Jadwal kerja enam hari

### Hari 1 — Tetapkan cakupan, desain, dan fondasi

**Target akhir hari:** tim sepakat mengenai satu alur demo, pembagian tugas, dan struktur sistem; kedua anggota sudah bisa mulai membangun secara paralel.

| Anggota 1 | Anggota 2 |
|---|---|
| Menentukan skema data minimum: pengguna, mitra, produk, stok, laporan penjualan, usulan, dan riwayat. | Membuat sketsa halaman utama: login, dashboard pemilik, laporan mitra, hasil agen, dan persetujuan. |
| Menyiapkan repository, struktur proyek, database, dan autentikasi dasar. | Membuat proyek frontend, struktur navigasi, dan komponen antarmuka dasar. |
| Menentukan kontrak API dan tools agen bersama Anggota 2. | Membuat kerangka proposal bagian A–I dan mengumpulkan kebutuhan identitas tim serta template cover. |
| Menentukan penyedia/model AI berdasarkan akses dan anggaran yang tersedia. | Menyiapkan konsep poster dan daftar data yang akan ditampilkan. |

**Bersama:**

- Tetapkan aturan contoh, seperti ambang data usang, cara menghitung usulan, dan siapa yang boleh menyetujui.
- Tentukan data dummy dan skenario demo, termasuk satu mitra dengan data usang.
- Jika memungkinkan, hubungi minimal satu pemilik usaha konsinyasi dan satu mitranya untuk wawancara singkat. Jika belum ada akses, tandai kebutuhan validasi sebagai keterbatasan.
- Tulis daftar fitur **wajib** dan **ditunda** di repository.

**Keputusan akhir hari:** jangan menambah fitur baru yang mengganggu alur inti tanpa menghapus pekerjaan lain.

---

### Hari 2 — Bangun pencatatan dan tampilan inti

**Target akhir hari:** data titipan dan laporan sederhana tersimpan serta bisa ditampilkan melalui aplikasi.

| Anggota 1 | Anggota 2 |
|---|---|
| Membuat tabel dan API produk, mitra, saldo stok, dan laporan penjualan. | Membuat dashboard pemilik dan halaman laporan mitra. |
| Menerapkan autentikasi dan pembatasan data berdasarkan peran. | Menghubungkan halaman dengan API asli, bukan hanya data statis di tampilan. |
| Menyiapkan data dummy yang konsisten. | Menulis draf latar belakang, target pengguna, ruang lingkup, dan solusi berdasarkan riset yang sudah ada. |
| Membuat aturan penanda data usang dan perhitungan usulan deterministik. | Membuat diagram arsitektur dan alur pengguna versi awal. |

**Pemeriksaan bersama:** akun mitra A tidak dapat melihat atau mengubah data mitra B. Laporan nol penjualan harus dibedakan dari mitra yang belum mengirim laporan.

---

### Hari 3 — Implementasikan agen dan draf usulan

**Target akhir hari:** pemilik dapat meminta pemeriksaan dan memperoleh draf yang disimpan beserta alasan dan status data.

| Anggota 1 | Anggota 2 |
|---|---|
| Mengintegrasikan model AI dengan tool calling melalui backend. | Membuat halaman instruksi atau tombol pemeriksaan agen. |
| Membuat tools minimum: membaca kondisi titipan, memeriksa kesegaran data, menghitung usulan melalui backend, dan menyimpan draf. | Menampilkan langkah atau hasil pemeriksaan, data usang, dasar usulan, serta draf yang tersimpan. |
| Membatasi kemampuan agen: tidak dapat menyetujui usulan atau mengubah stok secara bebas. | Menyiapkan tampilan edit usulan oleh pemilik. |
| Mencatat hasil pemanggilan tool dan kesalahan yang relevan untuk penelusuran. | Melanjutkan bagian solusi dan rancangan teknis proposal sesuai implementasi aktual. |

**Contoh perilaku yang harus diuji:**

- Mitra A memiliki data mutakhir → agen menyusun draf berdasarkan hasil perhitungan backend.
- Mitra B memiliki data usang → agen menandai kebutuhan konfirmasi; angka lama tidak diperlakukan sebagai kondisi pasti.
- Layanan AI gagal → aplikasi menampilkan kegagalan dengan jelas dan tidak menciptakan draf atau persetujuan palsu.

Pada akhir hari, lakukan integrasi bersama. **Alur agen harus memakai pemanggilan tool yang nyata**, bukan jawaban yang ditulis tetap untuk skenario demo.

---

### Hari 4 — Persetujuan, pengujian, dan deployment awal

**Target akhir hari:** alur utama berjalan dari aplikasi yang sudah terpasang secara online.

| Anggota 1 | Anggota 2 |
|---|---|
| Membuat endpoint persetujuan yang memeriksa ulang hak akses dan ketersediaan stok. | Menghubungkan edit dan tombol persetujuan ke backend. |
| Mencatat status dan riwayat tindakan penting; memastikan permintaan berulang tidak menyebabkan tindakan ganda. | Membuat tampilan status usulan dan riwayat yang mudah dipahami. |
| Melakukan deployment backend/database dan mengatur environment variables. | Melakukan deployment frontend dan menyiapkan akun demo. |
| Menulis bagian teknis README. | Menulis petunjuk penggunaan dan menyiapkan skenario pengujian juri. |

**Uji bersama pada deployment:**

1. Login sebagai pemilik dan mitra.
2. Mitra mengirim laporan.
3. Pemilik menjalankan agen.
4. Data usang ditandai.
5. Draf tersimpan dan dapat diedit.
6. Pemilik menyetujui.
7. Mitra tidak dapat menyetujui sebagai pemilik.
8. Jika stok tidak cukup, persetujuan ditolak dengan penjelasan.
9. Riwayat menunjukkan tindakan yang benar.

**Titik keputusan:** jika alur inti belum stabil, gunakan hari kelima untuk memperbaikinya. Tunda fitur pengiriman, penerimaan, dan notifikasi lanjutan.

---

### Hari 5 — Stabilkan produk dan susun seluruh materi

**Target akhir hari:** aplikasi siap dinilai, draf lengkap proposal tersedia, dan poster hampir selesai.

| Anggota 1 | Anggota 2 |
|---|---|
| Memperbaiki bug dari pengujian hari keempat dan meninjau validasi stok/hak akses. | Mengambil 3–6 tangkapan layar dari aplikasi yang sudah berjalan. |
| Melengkapi README dan memastikan tidak ada API key atau rahasia di repository. | Menyelesaikan proposal, termasuk diagram dan keterangan tangkapan layar. |
| Menyediakan daftar versi teknologi dan dependency **yang benar-benar dipakai**. | Membuat poster 1080 × 1350 dan menyiapkan naskah video. |
| Jika inti sudah stabil, membantu membuat respons mitra atau alur pengiriman sederhana. | Menguji keterbacaan poster, alur demo, dan penjelasan manfaat. |

**Bersama:**

- Lakukan uji dari awal menggunakan data dummy yang sama seperti rencana video.
- Periksa kembali sumber penelitian; bedakan fakta dari studi kasus, hipotesis, dan hasil uji tim.
- Jika ada wawancara, tulis jumlah dan konteks responden secara jujur; jangan menggeneralisasikannya sebagai kondisi seluruh UMKM.
- Tentukan metrik uji yang bisa diukur, misalnya keberhasilan tugas dan waktu menyusun usulan. **Target metrik bukan hasil yang sudah tercapai.**
- Siapkan proposal dalam dokumen yang dapat diekspor ke PDF; pastikan template cover asli digunakan.

---

### Hari 6 — Bekukan versi, rekam, dan periksa pengumpulan

**Target akhir hari:** semua berkas dan tautan siap dikumpulkan, dengan cadangan waktu untuk masalah teknis.

| Anggota 1 | Anggota 2 |
|---|---|
| Menetapkan commit final, memastikan repository publik, dan memverifikasi deployment menggunakan commit yang sama. | Merekam video satu take dari deployment final dan mengunggahnya sesuai ketentuan. |
| Menguji aplikasi dan akun demo dari browser tanpa sesi login sebelumnya. | Mengekspor proposal ke PDF dan memeriksa format, jumlah halaman, ukuran, dan nama berkas. |
| Memeriksa README, kredensial demo, dan tautan instalasi atau aplikasi. | Mengekspor poster dan memeriksa dimensi, ukuran, format, serta nama berkas. |
| Membantu verifikasi akhir semua tautan. | Membantu verifikasi akhir semua tautan. |

**Urutan hari keenam yang disarankan:**

1. Selesaikan perbaikan dan tetapkan commit final.
2. Pastikan deployment berhasil menggunakan commit tersebut.
3. Jalankan satu uji penuh dengan akun demo.
4. Ambil ulang tangkapan layar jika tampilan berubah dari versi proposal.
5. Rekam video dari deployment final dalam satu take.
6. Unggah video dan uji akses melalui jendela privat.
7. Ekspor proposal dan poster; periksa setiap berkas.
8. Kumpulkan dengan menyisakan waktu cadangan.

Jika setelah video direkam ada perubahan pada kode atau deployment, **uji ulang dan rekam ulang video** agar tetap sesuai dengan versi yang dikumpulkan.

## 5. Alur kerja agen untuk ditunjukkan ke juri

Arsitektur dan implementasi dapat disederhanakan seperti berikut:

```mermaid
flowchart TD
    U["Pemilik dan mitra"] --> F["Frontend web"]
    F --> B["Backend dan aturan bisnis"]
    B --> D["Database"]
    B --> A["Agen AI"]
    A --> T["Tools backend"]
    T --> D
    B --> P["Persetujuan pemilik"]
```

Contoh instruksi: **“Periksa kondisi titipan seluruh mitra dan siapkan usulan untuk yang membutuhkan.”**

| Tahap | Pelaksana | Hasil |
|---|---|---|
| Membaca stok, laporan, dan waktu pembaruan | Agen melalui tools | Data yang tersedia untuk diperiksa |
| Menilai kelayakan data | Backend berdasarkan aturan | Data mutakhir diproses; data usang ditandai |
| Menghitung usulan awal | Backend | Jumlah berdasarkan rumus dan stok yang tersedia |
| Menyusun alasan dan menyimpan draf | Agen melalui tools terbatas | Draf yang bisa ditinjau |
| Mengedit dan menyetujui | Pemilik | Keputusan manusia |
| Memvalidasi ulang dan mencatat hasil | Backend | Status dan riwayat yang dapat diperiksa |

Dengan susunan ini, **perhitungan dan izin ditangani backend**, sementara agen mengoordinasikan langkah dan menjelaskan hasil. Pilih model, framework, versi, dan library pada hari pertama sesuai yang benar-benar tersedia; cantumkan versi aktual di proposal dan README setelah implementasi.

## 6. Rencana penyusunan proposal

Agar tidak melewati batas **10 halaman isi**, gunakan alokasi awal berikut:

| Bagian | Alokasi isi yang disarankan |
|---|---:|
| B. Latar belakang | 2 halaman |
| C. Solusi | 1½ halaman |
| D. Rancangan teknis | 3 halaman |
| E. Rencana pengerjaan | 1 halaman |
| F. Dampak dan keberlanjutan | 1 halaman |
| G. Kesimpulan dan saran | ½ halaman |
| Cadangan untuk penyesuaian tata letak | 1 halaman |
| **Total isi** | **Maksimal 10 halaman** |

Di luar itu: cover memakai template wajib, daftar pustaka maksimal satu halaman, dan lampiran maksimal lima halaman.

Untuk bagian teknis, sertakan diagram arsitektur, alur pengguna dan agen, nama model/framework, daftar tools/API yang **benar-benar dipanggil**, serta versi tech stack. Untuk kesimpulan, jelaskan batasan sistem yang benar-benar dibangun pada akhir hari kelima atau keenam.

Lampiran dapat memuat **3–6 screenshot nyata**, masing-masing dengan keterangan satu baris. Potongan kode bersifat opsional; jika digunakan, maksimal 10 baris per blok dan mengikuti format yang ditentukan.

## 7. Rencana README dan repository

Repository publik harus memiliki seluruh bagian wajib berikut:

1. **Project header:** MIRUGA dan deskripsi singkat.
2. **Key features:** hanya fitur yang sudah berfungsi.
3. **Tech stack:** teknologi, versi, dan dependency utama.
4. **System prerequisites:** kebutuhan perangkat lunak untuk menjalankan proyek.
5. **Environment variables:** nama variabel dan fungsinya, tanpa nilai rahasia.
6. **Getting started:** cara memasang, mengonfigurasi, dan menjalankan.
7. **Usage example:** contoh alur pemilik dan mitra.
8. **Demo credentials:** akun demo yang aman untuk dibagikan kepada juri.
9. **License & acknowledgments:** lisensi dan atribusi sumber yang relevan.

Sertakan juga URL deployment, petunjuk menyiapkan data dummy, dan batasan sistem. Gunakan kredensial yang khusus untuk demo, bukan akun pribadi atau akun dengan akses ke data asli.

## 8. Rencana video demonstrasi

Target aman: **sekitar 2 menit 15 detik**, menyisakan ruang jika beberapa langkah memerlukan waktu lebih lama.

| Waktu | Isi |
|---|---|
| 00:00–00:15 | Judul, masalah singkat, dan tujuan aplikasi. |
| 00:15–00:35 | Tampilkan dashboard pemilik, mitra, dan kondisi stok. |
| 00:35–00:55 | Tunjukkan laporan atau data mitra, termasuk satu data yang usang. |
| 00:55–01:25 | Jalankan agen; tunjukkan pemeriksaan, penggunaan tools atau jejak hasil, dan draf. |
| 01:25–01:50 | Pemilik memeriksa, mengubah jika perlu, dan menyetujui usulan. |
| 01:50–02:05 | Tunjukkan status dan riwayat hasil persetujuan. |
| 02:05–02:15 | Sampaikan manfaat, kendali manusia, dan batasan utama. |

Semua tindakan aplikasi direkam **dalam satu rekaman layar berkelanjutan**. Gunakan data sintetis, lalu unggah ke YouTube Unlisted atau Google Drive dengan akses “Anyone with the link can view”. Pastikan tautan tetap aktif hingga **19 Januari 2027 pukul 23.59 WIB**, sesuai ketentuan yang Anda berikan.

## 9. Pemeriksaan terakhir sebelum pengumpulan

- [ ] Cover menggunakan template resmi.
- [ ] Proposal A4 portrait, margin dan tipografi sesuai; maksimal 10 halaman isi.
- [ ] Daftar pustaka maksimal satu halaman dan menggunakan gaya IEEE.
- [ ] Lampiran maksimal lima halaman dengan 3–6 screenshot aplikasi berjalan.
- [ ] PDF maksimal 10 MB dan nama berkas sesuai pola kompetisi.
- [ ] GitHub publik, README lengkap, tidak memuat rahasia, dan sesuai deployment.
- [ ] URL aplikasi dan akun demo dapat digunakan juri.
- [ ] Poster portrait 4:5, 1080 × 1350, PNG/JPG, maksimal 5 MB, dan nama benar.
- [ ] Video 90 detik–3 menit, minimal 720p, satu take, memakai versi deployment final.
- [ ] Tautan video dapat diakses tanpa meminta izin.
- [ ] Fitur, angka dampak, hasil riset, dan batasan yang tertulis sesuai bukti yang tersedia.

**Prioritas jika waktu mulai tertinggal:** selesaikan alur agen–draf–persetujuan dan deployment terlebih dahulu, lalu pastikan seluruh dokumen wajib terkumpul. Fitur tambahan hanya dikerjakan setelah alur inti stabil.   
