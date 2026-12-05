"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ImagePlus, Sparkles, Trash2 } from "lucide-react";
import { Alert, buttonStyles } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { equipCosmeticAction, updateBannerAction } from "@/lib/actions/member";
import { getBannerTheme } from "@/lib/banners";
import { RARITY_LABELS, type CosmeticRarity } from "@/lib/cosmetics";
import { cn } from "@/lib/utils";
import { BannerBackdrop } from "./banner-backdrop";

type BackgroundItem = {
  id: number;
  name: string;
  payload: string;
  rarity: CosmeticRarity;
  equipped: number;
};

async function compressBannerImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Pilih file gambar JPG, PNG, atau WebP.");
  }
  if (file.size > 12_000_000) {
    throw new Error("Ukuran file maksimal 12 MB.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Foto tidak bisa dibaca. Coba file lain."));
      element.src = objectUrl;
    });

    const maxDimension = 1600;
    const scale = Math.min(1, maxDimension / image.width, maxDimension / image.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Browser tidak mendukung pemrosesan foto.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let quality = 0.82;
    let data = canvas.toDataURL("image/webp", quality);
    if (!data.startsWith("data:image/webp")) {
      data = canvas.toDataURL("image/jpeg", 0.86);
    }
    while (data.length > 850_000 && quality > 0.45) {
      quality -= 0.08;
      data = canvas.toDataURL(data.startsWith("data:image/webp") ? "image/webp" : "image/jpeg", quality);
    }
    if (data.length > 880_000) {
      throw new Error("Foto masih terlalu besar setelah dikompres. Coba foto dengan resolusi lebih kecil.");
    }
    return data;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function BannerStudio({
  items,
  banner,
}: {
  items: BackgroundItem[];
  banner: { photo: string; position: number };
}) {
  const [photo, setPhoto] = useState(banner.photo);
  const [position, setPosition] = useState(banner.position);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const equipped = items.find((item) => item.equipped === 1) ?? null;
  const previewTheme = equipped?.payload ?? items[0]?.payload ?? "aurora";
  const theme = getBannerTheme(previewTheme);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-5 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/5 text-2xl">{theme.emoji}</span>
        <p className="mt-3 text-sm font-bold text-white">Banner masih terkunci</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          Redeem salah satu background dengan poin, lalu upload fotomu di sini. Banner tampil di profil dan halaman player publik.
        </p>
        <Link href="/rewards?kind=background" className={cn(buttonStyles.primary, "mt-3")}>
          <Sparkles className="size-4" /> Lihat background
        </Link>
      </div>
    );
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      setPhoto(await compressBannerImage(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memproses foto.");
    } finally {
      setProcessing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-4">
      <form action={updateBannerAction} className="space-y-3">
        <input type="hidden" name="photo" value={photo} />
        <input type="hidden" name="position" value={position} />

        <div className="relative h-32 overflow-hidden rounded-2xl border border-white/10 sm:h-36">
          <BannerBackdrop theme={previewTheme} photo={photo} position={position} preview particles={false} />
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
            <span>{theme.emoji}</span> {theme.label}
          </div>
          <p className="absolute bottom-2.5 left-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60">
            Preview banner
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            className={cn(
              buttonStyles.dark,
              "cursor-pointer",
              processing && "pointer-events-none opacity-60",
            )}
          >
            <ImagePlus className="size-4" />
            {processing ? "Memproses foto..." : photo ? "Ganti foto" : "Upload foto"}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
          </label>
          {photo && (
            <button type="submit" name="remove" value="1" className={buttonStyles.danger}>
              <Trash2 className="size-4" /> Hapus foto
            </button>
          )}
          <p className="text-[10px] text-zinc-600">JPG / PNG / WebP · otomatis dikompres</p>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="banner-position" className="label mb-0">
              Posisi vertikal foto
            </label>
            <span className="text-[10px] text-zinc-600">{position}%</span>
          </div>
          <input
            id="banner-position"
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-lime-400"
          />
          <p className="mt-1.5 text-[10px] text-zinc-600">
            Geser untuk mengatur bagian foto yang terlihat di banner.
          </p>
        </div>

        {!equipped && (
          <p className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-[10px] leading-relaxed text-amber-200/80">
            Pilih salah satu background di bawah dan pasang untuk menampilkan banner di profil.
          </p>
        )}

        {error && <Alert tone="error">{error}</Alert>}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-3">
          <p className="text-[10px] text-zinc-600">
            {photo ? "Foto tersimpan di database dan hanya tampil di banner." : "Belum ada foto. Tema animasi tetap tampil."}
          </p>
          <SubmitButton pendingText="Menyimpan banner..." disabled={processing}>
            <Sparkles className="size-4" /> Simpan banner
          </SubmitButton>
        </div>
      </form>

      <div className="space-y-2 border-t border-white/5 pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
            Background dimiliki
          </p>
          <Link href="/rewards?kind=background" className="inline-flex items-center gap-1 text-[10px] font-bold text-neon hover:underline">
            Toko <ArrowRight className="size-3" />
          </Link>
        </div>
        {items.map((item) => {
          const itemTheme = getBannerTheme(item.payload);
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border p-2.5",
                item.equipped ? "border-neon/25 bg-neon/[0.04]" : "border-white/5 bg-white/[0.03]",
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-black/30 text-base">
                {itemTheme.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold text-white">{item.name}</p>
                <p className="text-[9px] text-zinc-500">
                  {itemTheme.label} · {RARITY_LABELS[item.rarity]}
                </p>
              </div>
              {item.equipped ? (
                <span className="rounded-full bg-neon/10 px-2 py-0.5 text-[9px] font-bold uppercase text-neon">
                  Dipakai
                </span>
              ) : (
                <form action={equipCosmeticAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="redirectTo" value="/profile" />
                  <input type="hidden" name="equip" value="1" />
                  <button type="submit" className="rounded-full bg-white/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-zinc-300 transition hover:bg-white/10 hover:text-white">
                    Pakai
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
