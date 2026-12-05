import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Smash Club — Main. Naik Rank. Jadi Legenda.",
    template: "%s · Smash Club",
  },
  description:
    "Sistem komunitas badminton: booking sesi main, approval anggota, ranking MMR, poin & cosmetics, dan turnamen bulanan/tahunan.",
  applicationName: "Smash Club",
  keywords: ["badminton", "komunitas badminton", "booking lapangan", "turnamen", "MMR"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body className="min-h-screen font-sans text-zinc-100">{children}</body>
    </html>
  );
}
