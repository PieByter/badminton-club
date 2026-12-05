"use client";

import { useActionState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { changePasswordAction } from "@/lib/actions/member";
import type { ActionState } from "@/lib/actions/types";
import { Alert } from "./ui";
import { SubmitButton } from "./submit-button";

export function PasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(changePasswordAction, null);

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="currentPassword" className="label">
          Password sekarang
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="newPassword" className="label">
            Password baru
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="confirmPassword" className="label">
            Konfirmasi
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className="field"
          />
        </div>
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}
      {state?.success && <Alert tone="success">{state.success}</Alert>}

      <SubmitButton variant="dark" className="w-full" pendingText="Menyimpan...">
        <KeyRound className="size-3.5" /> Ganti password
      </SubmitButton>
      <p className="flex items-start gap-1.5 text-[10px] leading-relaxed text-zinc-600">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
        Disarankan ganti password demo sebelum dipakai lebih lanjut.
      </p>
    </form>
  );
}
