import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const overview = getAdminOverview();

  return (
    <div className="space-y-7">
      <div className="surface-soft flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-xl border border-neon/20 bg-neon/5 px-3 py-2">
            <ShieldCheck className="size-4 text-neon" />
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neon">Admin console</p>
              <p className="text-xs font-semibold text-white">{admin.name}</p>
            </div>
          </div>
          <AdminNav pending={overview.pending_users} pendingPayments={overview.pending_payments} />
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 transition hover:text-neon"
        >
          Lihat situs <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
      {children}
    </div>
  );
}
