"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export function ConfirmSubmit({
  children,
  message,
  className,
  disabled = false,
  pendingText = "Memproses...",
  name,
  value,
}: {
  children: ReactNode;
  message?: string;
  className?: string;
  disabled?: boolean;
  pendingText?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending || disabled}
      onClick={(event) => {
        if (message && !window.confirm(message)) event.preventDefault();
      }}
      className={cn(className, "disabled:cursor-not-allowed disabled:opacity-50")}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? pendingText : children}
    </button>
  );
}
