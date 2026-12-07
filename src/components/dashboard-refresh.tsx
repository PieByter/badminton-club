"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function DashboardRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        startTransition(() => router.refresh());
      }
    }, 15_000);
    return () => window.clearInterval(interval);
  }, [router]);

  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-zinc-300 transition hover:bg-white/10 hover:text-white"
      title="Refresh sekarang (otomatis tiap 15 detik)"
    >
      <RefreshCw className={cn("size-3", pending && "animate-spin")} />
      Refresh
      <span className="text-[8px] font-medium uppercase tracking-wide text-zinc-600">auto 15s</span>
    </button>
  );
}
