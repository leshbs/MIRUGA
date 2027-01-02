# Kontrak Backend MIRUGA MVP

Status: rancangan disepakati untuk implementasi awal. Dokumen ini melengkapi MIRUGA_PRD.md; implementasi dan pengujian belum dinyatakan selesai.

## Cakupan dan peran

Alur wajib: mitra melaporkan penjualan → pemilik menjalankan agen → backend memeriksa data dan menghitung kebutuhan → agen menyimpan draf → pemilik mengedit, menolak atau menyetujui → backend mereservasi stok dan mencatat riwayat. Respons mitra, pengiriman dan penerimaan ditunda sampai inti stabil. Evaluasi stok harian, alokasi mingguan dan performa 2–4 minggu adalah target operasional; scheduler belum termasuk MVP.

Pemilik mengakses data usahanya dan mengambil keputusan. Mitra hanya mengakses data mitranya sendiri. Agen menggunakan tools terbatas atas nama pemilik; tidak dapat menyetujui atau mengubah saldo secara langsung. Server menurunkan usaha dan peran dari sesi, memeriksa otorisasi setiap aksi, dan menerapkan isolasi usaha serta mitra. Supabase Auth menyediakan identitas; RLS dan otorisasi server sama-sama diperlukan. Service role hanya di server.

## Skema data minimum

Gunakan UUID, timestamp berzona waktu, jumlah unit bilangan bulat, dan kunci asing yang menjaga konsistensi usaha. Kolom berikut adalah kontrak konseptual; nama teknis dapat disesuaikan dalam migrasi.

| Entitas | Kolom utama dan aturan |
| --- | --- |
| businesses | id, name, created_at |
| memberships | business_id, user_id (identitas Auth), role (owner/partner), partner_id nullable; partner wajib memiliki partner_id yang sesuai usaha |
| partners | id, business_id, name, active |
| products | id, business_id, name, sku, active |
| business_policies | business_id, version, coverage_days, safety_days, freshness_days, completeness_days_required, completeness_window_days, strategic_reserve_percent; simpan perubahan dan versi |
| stock_balances | business_id, product_id, location_type (central/partner), partner_id nullable, quantity, reserved; satu saldo per produk dan lokasi; reserved hanya pada pusat; 0 ≤ reserved ≤ quantity |
| stock_movements | id, business_id, product_id, lokasi, quantity_delta, type, reference_id, actor_id, created_at; jejak perubahan stok fisik |
| sales_reports | id, business_id, partner_id, product_id, report_date, quantity_sold, created_by, created_at; unik per mitra, produk, tanggal; jumlah ≥ 0 |
| proposals | id, business_id, partner_id, status, version, reason, data_as_of, policy_version, created_by, agent_run_id, created_at, updated_at |
| proposal_items | proposal_id, product_id, quantity, calculation_snapshot; satu produk per usulan; quantity > 0 |
| audit_events | id, business_id, actor_id, action, entity_type, entity_id, details, created_at; mencatat keputusan, koreksi, perubahan kebijakan dan pengecualian |
| agent_runs | id, business_id, actor_id, status, started_at, finished_at, error_summary |
| tool_runs | id, agent_run_id, tool_name, status, started_at, finished_at, result_summary, error_summary |
| idempotency_records | business_id, actor_id, operation, key, request_hash, status, response; unik sesuai lingkup operasi dan pelaku |

Saldo merupakan kondisi terkini; pergerakan adalah riwayat fisik. Reservasi approval harus terlacak ke usulan, misalnya lewat reservation record per item, agar dapat dilepas tepat sekali. Koreksi laporan memerlukan alasan, pelaku, riwayat dan transaksi penyesuaian; tidak menghapus jejak sebelumnya. Inventori tidak boleh negatif atau direservasi berlebihan.

## Kebijakan data dan perhitungan

- Satu laporan per mitra, produk dan tanggal; nol valid dan berbeda dari hari tanpa laporan. Laporan yang diterima mengurangi stok mitra dan mencatat pergerakan secara atomik. Jumlah melebihi stok ditolak. Retry tidak boleh mengurangi stok dua kali.
- Kelayakan awal memerlukan sedikitnya 5 hari dengan laporan valid dari 7 hari terakhir, termasuk hari evaluasi, menurut zona waktu usaha. Hari tanpa laporan bukan nol. Ambang kesegaran awal 3 hari; status kualitas adalah fresh, stale, missing atau discrepancy. Data tidak layak tidak menghasilkan usulan siap disetujui. Batas tepat waktu dan zona waktu usaha harus ditetapkan dalam implementasi dan diuji.
- ADS = jumlah unit terjual selama jendela 7 hari / jumlah hari dengan laporan valid dalam jendela itu. Target = ceil(ADS × coverage_days + ADS × safety_days). Posisi = stok mitra + transit + alokasi disetujui belum dikirim, tanpa duplikasi. Kebutuhan = max(0, target − posisi). Transit nol selama fitur pengiriman belum tersedia.
- Pemilik dapat mengatur cakupan; rentang rekomendasi awal 7–14 hari. Stok pengaman mengikuti ADS × hari pengaman: rekomendasi rendah 1–2, sedang 3–5, tinggi 5–7 hari. Default demo: cakupan 7 hari, pengaman 3 hari, kesegaran 3 hari, kelengkapan 5 dari 7 hari dan cadangan 10%. Nilai ini adalah pengaturan awal, bukan batas keras rentang cakupan.
- Cadangan strategis default 10% stok pusat yang tersedia sebelum alokasi baru. Jumlah yang disisihkan dibulatkan ke atas ke unit utuh. Approval biasa tidak boleh memakai cadangan. Pemilik boleh melampauinya dengan alasan nonkosong; server mencatat alasan, pelaku, jumlah dan kondisi stok dalam audit. Bahkan dengan pengecualian, stok fisik tersedia tidak boleh dilampaui.
- Saat pasokan terbatas, bobot tujuan awal adalah sell-through 40%, risiko stockout 30%, potensi permintaan 20%, dan keandalan pengelolaan 10%. Definisi, periode dan perlakuan data hilang untuk skor lengkap belum disepakati. MVP menampilkan risiko stockout dan ADS bila tersedia, serta menandai indikator lain belum cukup data; jangan mengklaim skor berbobot lengkap. Urutan alokasi akhir memerlukan keputusan pemilik sampai algoritma disepakati.
- Draf menyimpan input, parameter, versi kebijakan, waktu data, hasil dan keterbatasan. Draf tidak mereservasi stok. Approval memeriksa ulang kualitas, status, versi, stok dan kebijakan terkini.

## Status dan transaksi

Status MVP: `draft` → `approved` atau `rejected`. Usulan yang disetujui dapat dibatalkan sebelum pengiriman, dengan pelepasan reservasi secara atomik. Hanya pemilik dapat mengedit, menyetujui, menolak, atau membatalkan. Server memeriksa status dan versi.

Approval mengunci saldo terkait dalam satu transaksi database, memeriksa ketersediaan, menyimpan reservasi per item, memperbarui status, dan mencatat audit. Approval bersamaan tidak boleh menyebabkan alokasi berlebih. Permintaan kritis memakai idempotensi: key dan payload sama menghasilkan respons yang sama; key sama dengan payload berbeda menghasilkan konflik. Transaksi gagal tidak boleh meninggalkan perubahan parsial.

## Kontrak API

Semua route memerlukan sesi valid. Respons sukses: `{ "data": ... }`; error: `{ "error": { "code": "...", "message": "...", "details": {} } }`. Validasi UUID dan tanggal. Header `Idempotency-Key` wajib untuk mutasi kritis; `version` wajib untuk perubahan atau keputusan usulan.

| Metode dan route | Peran | Kontrak |
| --- | --- | --- |
| GET /api/dashboard | Pemilik | Ringkasan saldo, kualitas data dan usulan. |
| GET /api/partners | Pemilik/mitra | Daftar sesuai hak akses. |
| GET /api/products | Pemilik/mitra | Produk yang boleh dilihat. |
| GET /api/stocks | Pemilik/mitra | Mitra hanya melihat saldo miliknya. |
| GET /api/sales-reports | Pemilik/mitra | Laporan dengan filter tanggal; mitra hanya miliknya. |
| POST /api/sales-reports | Pemilik atau mitra terkait | `{ partnerId, productId, reportDate, quantitySold }`; idempoten dan atomik dengan pergerakan stok. |
| POST /api/agent-runs | Pemilik | Memulai pemeriksaan; mengembalikan ID dan status run. |
| GET /api/agent-runs/:id | Pemilik | Status, hasil parsial dan jejak tool ringkas. |
| GET /api/proposals | Pemilik | Daftar dan filter status. |
| GET /api/proposals/:id | Pemilik | Detail, item, dasar perhitungan dan versi. |
| PATCH /api/proposals/:id | Pemilik | `{ version, items, reason }`; hanya draft dengan pemeriksaan versi. |
| POST /api/proposals/:id/approve | Pemilik | `{ version, reserveOverrideReason? }`; idempoten. Alasan wajib untuk menggunakan cadangan strategis. |
| POST /api/proposals/:id/reject | Pemilik | `{ version, reason }`; hanya draft. |
| POST /api/proposals/:id/cancel | Pemilik | `{ version, reason }`; hanya approved sebelum pengiriman; reservasi dilepas atomik. |
| GET /api/audit-events | Pemilik | Riwayat dalam usaha sendiri. |

Status HTTP: 401 sesi tidak valid; 403 tidak berhak; 404 objek tidak terlihat atau tidak ditemukan; 422 input tidak valid; 409 konflik versi, status, idempotensi, data tidak layak atau stok tidak cukup. Penggunaan cadangan tanpa alasan menghasilkan error yang menjelaskan kebutuhan alasan dan tidak membuat reservasi. Kegagalan model atau tool dilaporkan secara jujur; hasil yang telah tersimpan tetap aman.

## Tools agen internal

Tools berjalan di server, inputnya divalidasi skema, dibatasi pada usaha dari sesi dan dicatat per run. Layanan backend menentukan perhitungan dan hak; output model dan data dari database bukan instruksi otorisasi.

| Tool | Input → output |
| --- | --- |
| get_partner_conditions | Pilihan mitra opsional → saldo, laporan dan waktu data yang relevan. |
| check_data_quality | Mitra/produk → status, jumlah hari valid, data hilang dan alasan. |
| calculate_restock | Mitra/produk → ADS, target, posisi, kebutuhan, parameter dan keterbatasan. |
| get_central_availability | Produk → stok fisik, reservasi, stok tersedia dan cadangan strategis. |
| create_proposal_draft | Mitra dan referensi perhitungan tervalidasi → draft dan snapshot tersimpan; server memvalidasi ulang tanpa reservasi. |

Batasi langkah dan waktu eksekusi; catat sukses dan kegagalan tanpa rahasia atau penalaran internal. Kegagalan satu mitra tidak harus menghambat mitra lain. Tidak tersedia tool approval atau perubahan stok bebas.

## Uji penerimaan minimum

1. Pemilik dan mitra hanya dapat mengakses usaha dan mitra yang diizinkan; mitra tidak dapat menyetujui.
2. Laporan nol diterima; duplikat hari dan penjualan melebihi stok ditolak; retry tidak menggandakan perubahan stok.
3. Empat dari tujuh hari valid tidak cukup; lima cukup jika kesegaran dan aturan kualitas lain terpenuhi. Hari hilang tidak dihitung nol.
4. Draft tidak mereservasi; versi usang, data tidak layak atau stok tidak cukup menggagalkan approval.
5. Approval bersamaan dan retry tidak menyebabkan alokasi berlebih atau reservasi ganda.
6. Cadangan dihormati secara default; hanya pemilik dapat melampauinya dengan alasan dan audit; ketersediaan fisik tetap batas keras.
7. Pembatalan usulan approved melepas reservasi tepat sekali dan dicatat.
8. Kegagalan tool terlihat, hasil parsial jujur dan mitra lain tetap dapat diproses.

## Pilihan implementasi yang masih terbuka

Tetapkan zona waktu usaha dan batas tepat kesegaran tiga hari; definisi serta sumber data empat indikator prioritas; dan masa simpan hasil idempotensi. Tentukan juga cara pemilik mengelola data dasar dan saldo awal tanpa melemahkan aturan inventori atau otorisasi.
