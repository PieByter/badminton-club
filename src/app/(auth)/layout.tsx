import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="court-lines pointer-events-none absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute -left-40 top-1/3 size-96 rounded-full bg-court/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 -top-24 size-96 rounded-full bg-neon/10 blur-[120px]" />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Logo />
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
          Community OS
        </span>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">{children}</main>

      <footer className="relative z-10 py-6 text-center text-[11px] text-zinc-600">
        Smash Club · Medan · Main tiap Selasa & Jumat
      </footer>
    </div>
  );
}
