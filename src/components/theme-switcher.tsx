"use client";

import { Palette } from "lucide-react";
import { setThemeAction } from "@/lib/actions/theme";
import { THEMES } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeSwitcher({ className }: { className?: string }) {
  return (
    <details className={cn("group relative", className)}>
      <summary
        className="grid size-9 cursor-pointer list-none place-items-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:border-neon/40 hover:text-neon [&::-webkit-details-marker]:hidden"
        title="Ganti tema"
      >
        <Palette className="size-4" />
      </summary>
      <div className="surface absolute right-0 top-11 z-50 w-64 p-2 shadow-2xl">
        <p className="px-3 pb-2 pt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-600">
          Pilih tema
        </p>
        {THEMES.map((theme) => (
          <form
            key={theme.key}
            action={setThemeAction}
            onSubmit={() => {
              document.documentElement.dataset.theme = theme.key;
            }}
          >
            <input type="hidden" name="theme" value={theme.key} />
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/5"
            >
              <span
                className="size-5 shrink-0 rounded-full border border-white/20"
                style={{ backgroundColor: theme.swatch }}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-white">{theme.name}</span>
                <span className="block truncate text-[10px] text-zinc-500">{theme.description}</span>
              </span>
            </button>
          </form>
        ))}
        <p className="mt-1 border-t border-white/5 px-3 pt-2 text-[9px] text-zinc-600">
          Tema disimpan di perangkat dan profilmu.
        </p>
      </div>
    </details>
  );
}
