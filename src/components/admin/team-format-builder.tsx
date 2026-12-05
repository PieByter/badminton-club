"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  TEAM_FORMAT_PRESETS,
  TEAM_SLOT_TYPES,
  TEAM_SLOT_TYPE_LABELS,
  teamFormatQuota,
  type TeamFormatSlot,
  type TeamSlotType,
} from "@/lib/team-format";
import { buttonStyles } from "@/components/ui";
import { cn } from "@/lib/utils";

function newSlot(type: TeamSlotType): TeamFormatSlot {
  return {
    label: TEAM_SLOT_TYPE_LABELS[type],
    type,
    level: "Open",
  };
}

export function TeamFormatBuilder({
  slots,
  onChange,
  compact = false,
}: {
  slots: TeamFormatSlot[];
  onChange: (slots: TeamFormatSlot[]) => void;
  compact?: boolean;
}) {
  const quota = teamFormatQuota(slots);

  function updateSlot(index: number, patch: Partial<TeamFormatSlot>) {
    onChange(slots.map((slot, slotIndex) => (slotIndex === index ? { ...slot, ...patch } : slot)));
  }

  return (
    <div className={cn("space-y-3", compact ? "rounded-xl border border-white/10 bg-black/20 p-3" : "")}>
      {slots.length > 0 ? (
        <div className="space-y-2">
          {slots.map((slot, index) => (
            <div key={index} className="rounded-xl border border-white/5 bg-white/[0.03] p-2">
              <div className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-neon/10 font-mono text-[10px] font-bold text-neon">
                  {index + 1}
                </span>
                <input
                  value={slot.label}
                  onChange={(event) => updateSlot(index, { label: event.target.value })}
                  maxLength={40}
                  placeholder="Nama partai"
                  aria-label={`Nama partai ${index + 1}`}
                  className="field min-w-0 flex-1 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => onChange(slots.filter((_, slotIndex) => slotIndex !== index))}
                  title="Hapus partai"
                  className="grid size-7 shrink-0 place-items-center rounded-full text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_5rem] gap-2 pl-8">
                <select
                  value={slot.type}
                  onChange={(event) => updateSlot(index, { type: event.target.value as TeamSlotType })}
                  aria-label={`Tipe partai ${index + 1}`}
                  className="field py-1.5 text-xs"
                >
                  {TEAM_SLOT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {TEAM_SLOT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
                <input
                  value={slot.level}
                  onChange={(event) => updateSlot(index, { level: event.target.value })}
                  maxLength={12}
                  placeholder="Level"
                  aria-label={`Level partai ${index + 1}`}
                  className="field py-1.5 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-white/10 px-3 py-5 text-center text-[11px] text-zinc-600">
          Belum ada partai. Tambah match atau pilih preset di bawah.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onChange([...slots, newSlot("md")])} className={buttonStyles.dark}>
          <Plus className="size-3.5" /> Tambah match
        </button>
        <select
          value=""
          onChange={(event) => {
            const preset = TEAM_FORMAT_PRESETS.find((item) => item.id === event.target.value);
            if (preset) onChange(preset.slots.map((slot) => ({ ...slot })));
          }}
          aria-label="Pilih preset format"
          className="field w-auto min-w-48 py-2 text-xs"
        >
          <option value="">Preset format...</option>
          {TEAM_FORMAT_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-black/20 px-3 py-2 text-[10px]">
        <span className="text-zinc-400">
          <span className="font-bold text-sky-300">{quota.male} putra</span>
          <span className="mx-1 text-zinc-600">+</span>
          <span className="font-bold text-rose-300">{quota.female} putri</span>
          <span className="mx-1 text-zinc-600">=</span>
          <span className="font-bold text-white">{quota.total} pemain/tim</span>
        </span>
        <span className="text-zinc-600">{slots.length} partai</span>
      </div>
    </div>
  );
}
