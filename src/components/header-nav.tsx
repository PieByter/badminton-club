"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  Crown,
  Dumbbell,
  Gift,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Newspaper,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";

type HeaderUser = Pick<SessionUser, "id" | "name" | "role" | "avatar_color" | "points"> & {
  frame?: string;
  pet?: string;
  petName?: string;
  petVariant?: number;
  streak?: number;
};
import { logoutAction } from "@/lib/actions/auth";
import { cn, formatPoints } from "@/lib/utils";
import { FramedAvatar } from "./cosmetics";
import { StreakPill } from "./streak";
import { ThemeSwitcher } from "./theme-switcher";

const NAV_ITEMS = [
  { href: "/sessions", label: "Jadwal Main", icon: CalendarDays },
  { href: "/leaderboard", label: "Ranking", icon: Users },
  { href: "/tournaments", label: "Turnamen", icon: Trophy },
  { href: "/rewards", label: "Cosmetics", icon: Gift },
];

const INFO_ITEMS = [
  { href: "/rackets", label: "Raket & Gear", icon: Dumbbell },
  { href: "/news", label: "News & Tips", icon: Newspaper },
  { href: "/membership", label: "Membership", icon: Crown },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const infoActive = INFO_ITEMS.some((item) => isActive(pathname, item.href));

  return (
    <>
      <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 lg:flex">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition",
              isActive(pathname, item.href)
                ? "bg-white/10 text-white shadow-sm"
                : "text-zinc-400 hover:text-white",
            )}
          >
            {item.label}
          </Link>
        ))}
        <details className="group relative">
          <summary
            className={cn(
              "flex cursor-pointer list-none items-center gap-1 rounded-full px-4 py-1.5 text-sm font-semibold transition [&::-webkit-details-marker]:hidden",
              infoActive ? "bg-white/10 text-white shadow-sm" : "text-zinc-400 hover:text-white",
            )}
          >
            Info <ChevronDown className="size-3.5 transition group-open:rotate-180" />
          </summary>
          <div className="surface absolute left-0 top-full z-50 mt-2 w-48 p-2 shadow-2xl">
            {INFO_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                  isActive(pathname, item.href) ? "bg-neon/10 text-neon" : "text-zinc-300 hover:bg-white/5",
                )}
              >
                <item.icon className="size-4" /> {item.label}
              </Link>
            ))}
          </div>
        </details>
      </nav>

      <div className="hidden items-center gap-2.5 lg:flex">
        <ThemeSwitcher />
        {user ? (
          <>
            <StreakPill streak={user.streak ?? 0} className="hidden xl:inline-flex" />
            <Link
              href="/rewards"
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-400/15"
              title="Poin kamu"
            >
              <Gift className="size-3.5" />
              {formatPoints(user.points)}
            </Link>
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:border-neon/40 hover:text-neon"
                title="Admin panel"
              >
                <LayoutDashboard className="size-4" />
              </Link>
            )}
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1 pr-3 transition hover:border-white/20"
            >
              <FramedAvatar
                name={user.name}
                color={user.avatar_color}
                size="sm"
                frameKey={user.frame}
                petKey={user.pet}
                petName={user.petName}
                petVariant={user.petVariant}
              />
              <span className="max-w-28 truncate text-sm font-semibold text-white">{user.name.split(" ")[0]}</span>
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-white/5 hover:text-rose-300"
                title="Keluar"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </>
        ) : (
          <>
            <Link href="/login" className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:text-white">
              <LogIn className="size-4" /> Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-neon px-4 py-2 text-sm font-extrabold text-[#07110a] transition hover:brightness-110"
            >
              Gabung Klub
            </Link>
          </>
        )}
      </div>

      <ThemeSwitcher className="lg:hidden" />

      <details className="group relative lg:hidden">
        <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:text-white [&::-webkit-details-marker]:hidden">
          <Menu className="size-5" />
        </summary>
        <div className="surface absolute right-0 top-12 z-50 w-64 overflow-hidden p-2 shadow-2xl">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                isActive(pathname, item.href) ? "bg-neon/10 text-neon" : "text-zinc-300 hover:bg-white/5",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}

          <div className="my-2 h-px bg-white/10" />
          <p className="px-3 pb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-600">Info klub</p>
          {INFO_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                isActive(pathname, item.href) ? "bg-neon/10 text-neon" : "text-zinc-300 hover:bg-white/5",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}

          <div className="my-2 h-px bg-white/10" />

          {user ? (
            <>
              <Link href="/profile" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5">
                <FramedAvatar
                  name={user.name}
                  color={user.avatar_color}
                  size="xs"
                  frameKey={user.frame}
                  petKey={user.pet}
                  petName={user.petName}
                  petVariant={user.petVariant}
                />
                <span className="min-w-0 flex-1 truncate">{user.name}</span>
                <span className="text-xs font-bold text-amber-300">{formatPoints(user.points)} poin</span>
                <StreakPill streak={user.streak ?? 0} />
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-300 hover:bg-white/5">
                  <ShieldCheck className="size-4" /> Admin Panel
                </Link>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-300 hover:bg-white/5"
                >
                  <LogOut className="size-4" /> Keluar
                </button>
              </form>
            </>
          ) : (
            <div className="flex gap-2 p-1">
              <Link href="/login" className="flex-1 rounded-xl border border-white/10 px-3 py-2.5 text-center text-sm font-semibold text-white">
                Masuk
              </Link>
              <Link href="/register" className="flex-1 rounded-xl bg-neon px-3 py-2.5 text-center text-sm font-extrabold text-[#07110a]">
                Gabung
              </Link>
            </div>
          )}
        </div>
      </details>
    </>
  );
}
