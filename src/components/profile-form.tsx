"use client";

import { useActionState, useState } from "react";
import { Check, Save } from "lucide-react";
import { updateProfileAction } from "@/lib/actions/member";
import type { ActionState } from "@/lib/actions/types";
import { AVATAR_COLORS, AVATAR_COLOR_KEYS } from "@/lib/tiers";
import { cn } from "@/lib/utils";
import { Avatar } from "./avatar";
import { Alert } from "./ui";
import { SubmitButton } from "./submit-button";

export function ProfileForm({
  user,
}: {
  user: { name: string; caption: string; avatar_color: string; gender: string };
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateProfileAction, null);
  const [color, setColor] = useState(user.avatar_color);
  const [name, setName] = useState(user.name);
  const [caption, setCaption] = useState(user.caption);
  const [gender, setGender] = useState(user.gender);

  return (
    <form action={formAction} className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4">
        <Avatar name={name || user.name} color={color} size="lg" />
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">Preview profil</p>
          <p className="truncate text-lg font-bold text-white">{name || user.name}</p>
          <p className="truncate text-xs text-zinc-500">{caption || "Caption kamu akan tampil di sini."}</p>
        </div>
      </div>

      <div>
        <label htmlFor="name" className="label">
          Nama tampilan
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={3}
          maxLength={60}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="gender" className="label">
          Jenis kelamin
        </label>
        <select
          id="gender"
          name="gender"
          value={gender}
          onChange={(event) => setGender(event.target.value)}
          className="field"
        >
          <option value="unknown">Belum diisi</option>
          <option value="male">Pria</option>
          <option value="female">Wanita</option>
        </select>
        <p className="mt-1.5 text-[11px] text-zinc-600">
          Dipakai admin untuk randomize tim dan menyusun partai ganda campuran.
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="caption" className="label mb-0">
            Caption profil
          </label>
          <span className="text-[10px] text-zinc-600">{caption.length}/160</span>
        </div>
        <textarea
          id="caption"
          name="caption"
          value={caption}
          onChange={(event) => setCaption(event.target.value.slice(0, 160))}
          rows={3}
          maxLength={160}
          placeholder="Contoh: Pemain doubles yang selalu bawa shuttlecock cadangan."
          className="field resize-none"
        />
        <p className="mt-1.5 text-[11px] text-zinc-600">
          Caption tampil di kartu pemain, list main, dan papan peringkat.
        </p>
      </div>

      <div>
        <p className="label">Warna avatar</p>
        <input type="hidden" name="avatarColor" value={color} />
        <div className="flex flex-wrap gap-2">
          {AVATAR_COLOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setColor(key)}
              aria-label={`Pilih warna ${key}`}
              aria-pressed={color === key}
              className={cn(
                "grid size-9 place-items-center rounded-full bg-gradient-to-br transition",
                AVATAR_COLORS[key],
                color === key ? "ring-2 ring-white ring-offset-2 ring-offset-panel" : "opacity-70 hover:opacity-100",
              )}
            >
              {color === key && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </div>

      {state?.error && <Alert tone="error">{state.error}</Alert>}
      {state?.success && <Alert tone="success">{state.success}</Alert>}

      <SubmitButton pendingText="Menyimpan...">
        <Save className="size-4" /> Simpan profil
      </SubmitButton>
    </form>
  );
}
