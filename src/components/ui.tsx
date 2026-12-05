import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonStyles = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-neon px-5 py-2.5 text-sm font-extrabold text-[#07110a] transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
  dark: "inline-flex items-center justify-center gap-2 rounded-full bg-white/5 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10 active:scale-[0.98] disabled:opacity-50",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-full border border-neon/40 px-5 py-2.5 text-sm font-semibold text-neon transition hover:bg-neon/10 active:scale-[0.98] disabled:opacity-50",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50",
  subtle:
    "inline-flex items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-zinc-400 transition hover:bg-white/5 hover:text-white",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonStyles;
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonStyles[variant], className)}>
      {children}
    </Link>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  href,
  linkLabel = "Lihat semua",
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {(index || eyebrow) && (
          <div className="mb-2 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-neon">
            {index && <span className="text-zinc-500">{index}</span>}
            {eyebrow && <span>{eyebrow}</span>}
          </div>
        )}
        <h2 className="display text-3xl leading-none text-white sm:text-4xl">{title}</h2>
        {description && <p className="mt-2 max-w-2xl text-sm text-zinc-400">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-300 transition hover:text-neon"
        >
          {linkLabel}
          <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="surface flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {icon && <div className="grid size-12 place-items-center rounded-2xl bg-white/5 text-zinc-400">{icon}</div>}
      <div>
        <p className="font-semibold text-white">{title}</p>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-7">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-neon">{eyebrow}</p>
        )}
        <h1 className="display text-5xl leading-none text-white sm:text-6xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm text-zinc-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-rose-500/30 bg-rose-500/10 text-rose-200",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
    info: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  };
  return <div className={cn("rounded-xl border px-4 py-3 text-sm", styles[tone])}>{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="surface-soft p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
        {icon && <span className="text-zinc-500">{icon}</span>}
      </div>
      <p className="display mt-2 text-3xl leading-none text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
