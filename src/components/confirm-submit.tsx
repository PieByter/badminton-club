"use client";

import { useRef, useState, type ReactNode } from "react";
import { Info, Loader2, Trash2, TriangleAlert } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { buttonStyles } from "./ui";
import { Modal, type ModalTone } from "./ui/modal";

export function ConfirmSubmit({
  children,
  message,
  className,
  disabled = false,
  pendingText = "Memproses...",
  name,
  value,
  tone,
  title,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
}: {
  children: ReactNode;
  message?: string;
  className?: string;
  disabled?: boolean;
  pendingText?: string;
  name?: string;
  value?: string;
  tone?: Extract<ModalTone, "info" | "warning" | "danger">;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}) {
  const { pending } = useFormStatus();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  const inferredTone: Extract<ModalTone, "info" | "warning" | "danger"> =
    tone ??
    (/hapus|batalkan|nonaktifkan|tolak|reset/i.test(message ?? "") ||
    /rose|danger|red/i.test(className ?? "")
      ? "danger"
      : "warning");

  const dialogTitle =
    title ?? (inferredTone === "danger" ? "Yakin ingin melanjutkan?" : "Konfirmasi tindakan");
  const icon =
    inferredTone === "danger" ? (
      <Trash2 className="size-5" />
    ) : inferredTone === "info" ? (
      <Info className="size-5" />
    ) : (
      <TriangleAlert className="size-5" />
    );

  function confirm() {
    setOpen(false);
    const button = buttonRef.current;
    if (!button?.form) return;
    button.form.requestSubmit(button);
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="submit"
        name={name}
        value={value}
        disabled={pending || disabled}
        aria-haspopup={message ? "dialog" : undefined}
        aria-expanded={message ? open : undefined}
        onClick={(event) => {
          if (!message) return;
          event.preventDefault();
          setOpen(true);
        }}
        className={cn(className, "disabled:cursor-not-allowed disabled:opacity-50")}
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {pending ? pendingText : children}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={dialogTitle}
        description={message}
        tone={inferredTone}
        icon={icon}
        footer={
          <>
            <button
              type="button"
              onClick={() => setOpen(false)}
              data-autofocus
              className={buttonStyles.dark}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={confirm}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold transition active:scale-[0.98]",
                inferredTone === "danger"
                  ? "bg-rose-500 text-white hover:bg-rose-400"
                  : inferredTone === "info"
                    ? buttonStyles.primary
                    : "bg-amber-400 text-[#1a1200] hover:bg-amber-300",
              )}
            >
              {confirmLabel}
            </button>
          </>
        }
      />
    </>
  );
}
