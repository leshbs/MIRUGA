export type ReportStatus = "Selesai" | "Dalam tinjauan" | "Perlu perhatian";

export type PartnerReport = {
  id: string;
  partner: string;
  category: string;
  period: string;
  date: string;
  status: ReportStatus;
  summary: string;
  score: number;
};

export const partnerReports: PartnerReport[] = [
  { id: "RPT-2024-008", partner: "Kopi Kenangan Senja", category: "Keuangan", period: "Oktober 2024", date: "28 Okt 2024", status: "Dalam tinjauan", summary: "Laporan arus kas dan perkembangan usaha mitra untuk periode Oktober.", score: 86 },
  { id: "RPT-2024-007", partner: "Roti Pagi", category: "Operasional", period: "Oktober 2024", date: "26 Okt 2024", status: "Selesai", summary: "Rekap penjualan, distribusi, dan kegiatan operasional bulan ini.", score: 92 },
  { id: "RPT-2024-006", partner: "Dapur Bunda", category: "Keuangan", period: "Oktober 2024", date: "24 Okt 2024", status: "Perlu perhatian", summary: "Terdapat dokumen pendukung yang masih perlu dilengkapi oleh mitra.", score: 68 },
  { id: "RPT-2024-005", partner: "Kedai Kita", category: "Kinerja", period: "September 2024", date: "20 Okt 2024", status: "Selesai", summary: "Evaluasi capaian dan perkembangan program kemitraan triwulan ini.", score: 88 },
  { id: "RPT-2024-004", partner: "Kopi Kenangan Senja", category: "Operasional", period: "September 2024", date: "18 Okt 2024", status: "Selesai", summary: "Laporan kegiatan operasional dan tindak lanjut kerja sama mitra.", score: 90 },
  { id: "RPT-2024-003", partner: "Roti Pagi", category: "Keuangan", period: "September 2024", date: "15 Okt 2024", status: "Dalam tinjauan", summary: "Ringkasan pendapatan dan pengeluaran selama periode pelaporan.", score: 82 },
];

export const statusStyles: Record<ReportStatus, string> = {
  "Selesai": "bg-emerald-50 text-emerald-700",
  "Dalam tinjauan": "bg-amber-50 text-amber-700",
  "Perlu perhatian": "bg-rose-50 text-rose-700",
};

export type ResultStatus = "Selesai" | "Diproses" | "Perlu ditinjau";
export type AgentResult = { id: string; title: string; partner: string; agent: string; date: string; status: ResultStatus; summary: string; findings: string[] };

export const results: AgentResult[] = [
  { id: "AGN-028", title: "Analisis performa mitra", partner: "Kopi Kenangan Senja", agent: "Agen Analisis", date: "24 Okt 2024, 09.42", status: "Selesai", summary: "Performa penjualan menunjukkan pertumbuhan yang sehat dengan peluang peningkatan pada jam sore.", findings: ["Penjualan meningkat 18% dibanding periode sebelumnya.", "Produk kopi susu menjadi kontributor terbesar, sebesar 42% dari total penjualan.", "Pertimbangkan promosi pada pukul 15.00–17.00 untuk meningkatkan transaksi."] },
  { id: "AGN-027", title: "Pemeriksaan laporan bulanan", partner: "Roti Pagi", agent: "Agen Verifikasi", date: "23 Okt 2024, 15.18", status: "Perlu ditinjau", summary: "Terdapat perbedaan pada data transaksi yang membutuhkan perhatian pemilik.", findings: ["Ditemukan selisih pada rekap transaksi minggu ketiga.", "Periksa kembali dokumen pendukung sebelum menyetujui laporan."] },
  { id: "AGN-026", title: "Ringkasan aktivitas mitra", partner: "Dapur Bunda", agent: "Agen Ringkasan", date: "23 Okt 2024, 11.05", status: "Selesai", summary: "Aktivitas mitra berjalan stabil dan seluruh laporan telah dikirim tepat waktu.", findings: ["Seluruh laporan periode ini telah diterima.", "Tidak ditemukan perubahan signifikan pada aktivitas mitra."] },
  { id: "AGN-025", title: "Analisis tren penjualan", partner: "Kedai Kita", agent: "Agen Analisis", date: "22 Okt 2024, 16.30", status: "Diproses", summary: "Agen sedang menganalisis data penjualan mitra.", findings: [] },
  { id: "AGN-024", title: "Pemeriksaan laporan bulanan", partner: "Kopi Kenangan Senja", agent: "Agen Verifikasi", date: "21 Okt 2024, 10.12", status: "Selesai", summary: "Laporan bulanan telah diperiksa dan tidak ditemukan ketidaksesuaian.", findings: ["Data transaksi sesuai dengan laporan yang dikirim.", "Dokumen pendukung tersedia lengkap."] },
];

export type ApprovalStatus = "Menunggu" | "Disetujui" | "Ditolak";
export type Approval = { id: string; title: string; partner: string; type: string; date: string; status: ApprovalStatus; description: string; details: string; reason?: string };

export const initialApprovals: Approval[] = [
  { id: "PRS-042", title: "Laporan penjualan Oktober", partner: "Kopi Kenangan Senja", type: "Laporan bulanan", date: "24 Okt 2024", status: "Menunggu", description: "Laporan penjualan dan operasional mitra untuk periode Oktober 2024.", details: "Mitra telah mengirimkan rekap transaksi dan dokumen pendukung untuk ditinjau." },
  { id: "PRS-041", title: "Pengajuan promosi akhir pekan", partner: "Roti Pagi", type: "Pengajuan promosi", date: "23 Okt 2024", status: "Menunggu", description: "Pengajuan program promosi untuk meningkatkan penjualan akhir pekan.", details: "Diskon 10% untuk produk pilihan selama akhir pekan." },
  { id: "PRS-040", title: "Pembaruan informasi usaha", partner: "Dapur Bunda", type: "Perubahan data", date: "22 Okt 2024", status: "Menunggu", description: "Permintaan pembaruan jam operasional dan informasi kontak mitra.", details: "Jam operasional yang diajukan: Senin–Sabtu, pukul 08.00–20.00." },
  { id: "PRS-039", title: "Laporan penjualan September", partner: "Kedai Kita", type: "Laporan bulanan", date: "20 Okt 2024", status: "Disetujui", description: "Laporan penjualan dan operasional mitra untuk periode September 2024.", details: "Laporan telah ditinjau dan disetujui." },
  { id: "PRS-038", title: "Pengajuan promosi produk", partner: "Roti Pagi", type: "Pengajuan promosi", date: "18 Okt 2024", status: "Ditolak", description: "Pengajuan promosi untuk produk baru.", details: "Pengajuan telah ditinjau.", reason: "Mohon lengkapi rincian periode promosi." },
];

export const partners = [...new Set([...partnerReports, ...results, ...initialApprovals].map((item) => item.partner))];

export const partnerSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
/** Turns "24 Okt 2024" (a time may follow) into a sortable number. */
export function dateValue(date: string) {
  const [day, month, year] = date.split(",")[0].split(" ");
  return Number(year) * 10000 + (months.indexOf(month) + 1) * 100 + Number(day);
}
