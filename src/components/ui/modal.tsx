"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ModalTone = "neutral" | "info" | "warning" | "danger";

const TONE_STYLES: Record<
  ModalTone,
  { accent: string; icon: string; glow: string }
> = {
  neutral: {
    accent: "from-zinc-500 via-zinc-400 to-zinc-600",
    icon: "border-white/10 bg-white/5 text-zinc-300",
    glow: "bg-white/5",
  },
  info: {
    accent: "from-sky-400 via-cyan-300 to-sky-500",
    icon: "border-sky-400/25 bg-sky-400/10 text-sky-300",
    glow: "bg-sky-400/10",
  },
  warning: {
    accent: "from-amber-300 via-yellow-300 to-orange-400",
    icon: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    glow: "bg-amber-400/10",
  },
  danger: {
    accent: "from-rose-400 via-red-400 to-rose-600",
    icon: "border-rose-400/25 bg-rose-400/10 text-rose-300",
    glow: "bg-rose-400/10",
  },
};

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  tone = "neutral",
  closeOnBackdrop = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  tone?: ModalTone;
  closeOnBackdrop?: boolean;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const toneStyles = TONE_STYLES[tone];

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const target =
        panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ??
        panelRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
      target?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!panelRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6">
      <div
        className="animate-modal-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className="animate-modal-panel relative w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#07110a]/95 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl"
      >
        <div className={cn("h-1 w-full bg-gradient-to-r", toneStyles.accent)} />
        <div className={cn("pointer-events-none absolute -right-16 -top-20 size-48 rounded-full blur-[70px]", toneStyles.glow)} />

        <div className="relative p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            {icon && (
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl border", toneStyles.icon)}>
                {icon}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="text-lg font-extrabold leading-tight text-white">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog"
              className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-zinc-500 transition hover:bg-white/5 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          {children && <div className="mt-4">{children}</div>}
          {footer && <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
