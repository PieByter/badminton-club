"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Gift,
  LayoutDashboard,
  Ticket,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/approvals", label: "Approval", icon: UserCheck, badge: "pending" },
  { href: "/admin/sessions", label: "Sesi", icon: CalendarDays },
  { href: "/admin/tournaments", label: "Turnamen", icon: Trophy },
  { href: "/admin/rewards", label: "Rewards", icon: Gift },
  { href: "/admin/redemptions", label: "Redeem", icon: Ticket, badge: "redemptions" },
  { href: "/admin/players", label: "Anggota", icon: Users },
];

export function AdminNav({ pending, redemptions }: { pending: number; redemptions: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto">
      {ITEMS.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = item.badge === "pending" ? pending : item.badge === "redemptions" ? redemptions : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
              active ? "bg-neon text-[#07110a]" : "text-zinc-400 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon className="size-3.5" />
            {item.label}
            {count > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9px] font-extrabold",
                  active ? "bg-black/20 text-[#07110a]" : "bg-amber-400/20 text-amber-300",
                )}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
