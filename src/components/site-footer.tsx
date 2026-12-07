import Link from "next/link";
import { Camera, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "./logo";

const LINKS = [
  { href: "/sessions", label: "Jadwal Main" },
  { href: "/leaderboard", label: "Ranking" },
  { href: "/tournaments", label: "Turnamen" },
  { href: "/rewards", label: "Cosmetics" },
  { href: "/rackets", label: "Raket & Gear" },
  { href: "/news", label: "News & Tips" },
  { href: "/membership", label: "Membership" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-black/20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">
            Komunitas badminton yang main bareng, track performa, dan naik level bareng. Dari open play sampai
            turnamen tahunan.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-zinc-500">
            <MapPin className="size-3.5 text-neon" /> Medan, Sumatera Utara
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">Navigasi</p>
          <ul className="mt-4 space-y-2.5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-zinc-400 transition hover:text-neon">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">Komunitas</p>
          <div className="mt-4 flex gap-2">
            <span className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-400">
              <Camera className="size-4" />
            </span>
            <span className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-400">
              <MessageCircle className="size-4" />
            </span>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-600">
            Punya pertanyaan? Hubungi admin klub lewat WhatsApp komunitas. Main tiap Selasa & Jumat malam.
          </p>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-zinc-600 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Smash Club. Dibuat untuk komunitas badminton.</p>
          <p>
            Next.js · SQLite · <span className="text-zinc-500">MMR & poin system</span>
          </p>
        </div>
        <p className="mx-auto max-w-7xl px-4 pb-5 text-center text-[10px] leading-relaxed text-zinc-500 sm:px-6 lg:px-8">
          Pet sprites:{" "}
          <a
            href="https://thkaspar.itch.io/tth-animals"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-400 underline decoration-white/20 underline-offset-2 transition hover:text-neon"
          >
            Tiny, Tiny Heroes – Animals
          </a>{" "}
          by Kacper Woźniak,{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-400 underline decoration-white/20 underline-offset-2 transition hover:text-neon"
          >
            CC BY 4.0
          </a>
          ;{" "}
          <a
            href="https://opengameart.org/content/cute-pixel-animals"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-400 underline decoration-white/20 underline-offset-2 transition hover:text-neon"
          >
            Cute Pixel Animals
          </a>{" "}
          by hoanglam.bk57 (simplepixelart.com), CC BY 4.0;{" "}
          <a
            href="https://rainloaf.itch.io/capybara-sprite-sheet"
            target="_blank"
            rel="noreferrer"
            className="text-zinc-400 underline decoration-white/20 underline-offset-2 transition hover:text-neon"
          >
            Capybara
          </a>{" "}
          by Rainloaf. Dimodifikasi: crop, recolor, scale, dan animasi.
        </p>
      </div>
    </footer>
  );
}
