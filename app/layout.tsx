import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { ApprovalsProvider } from "@/lib/approvals-store";

export const metadata: Metadata = { title: "MIRUGA", description: "Ruang kerja pemilik untuk memantau mitra dan aktivitas agen." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><ApprovalsProvider><AppShell>{children}</AppShell></ApprovalsProvider></body></html>;
}

