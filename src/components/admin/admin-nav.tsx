"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Crown,
  LayoutDashboard,
  ShoppingBag,
  Sparkles,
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
  { href: "/admin/rewards", label: "Cosmetics", icon: Sparkles },
  { href: "/admin/memberships", label: "Membership", icon: Crown, badge: "payments" },
  { href: "/admin/redemptions", label: "Pembelian", icon: ShoppingBag },
  { href: "/admin/players", label: "Anggota", icon: Users },
];

export function AdminNav({ pending, pendingPayments = 0 }: { pending: number; pendingPayments?: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex min-w-0 flex-1 flex-wrap gap-1">
      {ITEMS.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const count = item.badge === "pending" ? pending : item.badge === "payments" ? pendingPayments : 0;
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
