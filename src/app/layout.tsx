import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { DEFAULT_THEME, isTheme, THEME_COOKIE } from "@/lib/theme";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  const cookieTheme = cookieStore.get(THEME_COOKIE)?.value;
  const theme = isTheme(cookieTheme) ? cookieTheme : isTheme(user?.theme) ? user.theme : DEFAULT_THEME;

  return (
    <html lang="id" data-theme={theme} data-scroll-behavior="smooth">
      <body className="min-h-screen font-sans text-zinc-100">{children}</body>
    </html>
  );
}
