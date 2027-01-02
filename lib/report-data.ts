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
  { id: "RPT-2024-008", partner: "Koperasi Maju Bersama", category: "Keuangan", period: "Oktober 2024", date: "28 Okt 2024", status: "Dalam tinjauan", summary: "Laporan arus kas dan perkembangan usaha mitra untuk periode Oktober.", score: 86 },
  { id: "RPT-2024-007", partner: "Tani Sejahtera", category: "Operasional", period: "Oktober 2024", date: "26 Okt 2024", status: "Selesai", summary: "Rekap hasil panen, distribusi, dan kegiatan operasional bulan ini.", score: 92 },
  { id: "RPT-2024-006", partner: "UMKM Bina Karya", category: "Keuangan", period: "Oktober 2024", date: "24 Okt 2024", status: "Perlu perhatian", summary: "Terdapat dokumen pendukung yang masih perlu dilengkapi oleh mitra.", score: 68 },
  { id: "RPT-2024-005", partner: "Koperasi Harapan", category: "Kinerja", period: "September 2024", date: "20 Okt 2024", status: "Selesai", summary: "Evaluasi capaian dan perkembangan program kemitraan triwulan ini.", score: 88 },
  { id: "RPT-2024-004", partner: "Mitra Usaha Mandiri", category: "Operasional", period: "September 2024", date: "18 Okt 2024", status: "Selesai", summary: "Laporan kegiatan operasional dan tindak lanjut kerja sama mitra.", score: 90 },
  { id: "RPT-2024-003", partner: "Tani Sejahtera", category: "Keuangan", period: "September 2024", date: "15 Okt 2024", status: "Dalam tinjauan", summary: "Ringkasan pendapatan dan pengeluaran selama periode pelaporan.", score: 82 },
];

export const statusStyles: Record<ReportStatus, string> = {
  "Selesai": "bg-emerald-50 text-emerald-700",
  "Dalam tinjauan": "bg-amber-50 text-amber-700",
  "Perlu perhatian": "bg-rose-50 text-rose-700",
};
