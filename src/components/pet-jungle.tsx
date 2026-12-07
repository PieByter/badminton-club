"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Leaf } from "lucide-react";
import { PetSprite } from "@/components/pets";
import { AVATAR_COLORS } from "@/lib/tiers";
import { cn } from "@/lib/utils";

export type PetRacer = {
  id: number;
  name: string;
  avatarColor: string;
  pet: string | null;
  petName: string | null;
  petVariant: number;
  flying: boolean;
  isMe: boolean;
};

type MotionState = {
  x: number;
  direction: 1 | -1;
  speed: number;
};

const LEAVES = [
  { left: "-3%", top: "-7%", rotate: "-18deg", scale: 1.2, delay: "0s" },
  { left: "11%", top: "-10%", rotate: "22deg", scale: 0.9, delay: "-1.2s" },
  { left: "29%", top: "-12%", rotate: "-8deg", scale: 1.35, delay: "-2.1s" },
  { left: "48%", top: "-9%", rotate: "15deg", scale: 1, delay: "-0.7s" },
  { left: "66%", top: "-13%", rotate: "-24deg", scale: 1.25, delay: "-1.8s" },
  { left: "83%", top: "-8%", rotate: "9deg", scale: 0.95, delay: "-2.6s" },
  { left: "96%", top: "-4%", rotate: "26deg", scale: 1.15, delay: "-1.4s" },
  { left: "-5%", top: "16%", rotate: "36deg", scale: 1.4, delay: "-0.9s" },
  { left: "98%", top: "15%", rotate: "-32deg", scale: 1.5, delay: "-2.2s" },
  { left: "2%", top: "30%", rotate: "-58deg", scale: 0.95, delay: "-1.6s" },
];
const BUSHES = [
  { left: "-5%", bottom: "-7%", width: "19%", height: "28%", delay: "-1.1s" },
  { left: "13%", bottom: "-8%", width: "14%", height: "20%", delay: "-2.4s" },
  { left: "72%", bottom: "-8%", width: "16%", height: "24%", delay: "-0.6s" },
  { left: "89%", bottom: "-7%", width: "18%", height: "30%", delay: "-1.9s" },
];
const FIREFLIES = Array.from({ length: 16 }, (_, index) => ({
  left: `${6 + ((index * 17) % 88)}%`,
  top: `${24 + ((index * 23) % 58)}%`,
  delay: `${(index % 7) * 0.6}s`,
  size: 2 + (index % 3),
}));
const VINES = [
  { left: "5%", height: "32%", delay: "-1.1s" },
  { left: "18%", height: "22%", delay: "-2.4s" },
  { left: "79%", height: "28%", delay: "-0.6s" },
  { left: "93%", height: "36%", delay: "-1.8s" },
];

function slotFor(racer: PetRacer, racers: PetRacer[]) {
  const band = racers.filter((item) => item.flying === racer.flying);
  const index = band.findIndex((item) => item.id === racer.id);
  const perRow = racer.flying ? 2 : 3;
  const rows = Math.max(1, Math.ceil(band.length / perRow));
  const row = Math.floor(index / perRow);
  const x = band.length === 1 ? 50 : 10 + (index / (band.length - 1)) * 80;
  const top = racer.flying
    ? rows === 1
      ? 32
      : 24 + (row / (rows - 1)) * 12
    : rows === 1
      ? 78
      : 71 + (row / (rows - 1)) * 9;

  return { x, top, direction: index % 2 === 0 ? ("right" as const) : ("left" as const) };
}

export function PetJungle({
  racers,
  sessionTitle,
}: {
  racers: PetRacer[];
  sessionTitle: string;
}) {
  const flyingCount = racers.filter((racer) => racer.flying).length;
  const groundCount = racers.length - flyingCount;
  const airRows = Math.max(1, Math.ceil(flyingCount / 2));
  const groundRows = Math.max(1, Math.ceil(groundCount / 3));
  const sceneHeight = Math.max(340, (airRows + groundRows) * 54 + 90);

  const [directions, setDirections] = useState<Record<number, 1 | -1>>(() => {
    const initial: Record<number, 1 | -1> = {};
    for (const racer of racers) {
      const slot = slotFor(racer, racers);
      initial[racer.id] = slot.direction === "right" ? 1 : -1;
    }
    return initial;
  });
  const motionRef = useRef<Map<number, MotionState>>(new Map());
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const motions = motionRef.current;

    racers.forEach((racer, index) => {
      if (!motions.has(racer.id)) {
        const slot = slotFor(racer, racers);
        motions.set(racer.id, {
          x: slot.x,
          direction: slot.direction === "right" ? 1 : -1,
          speed: 7 + (index % 4) * 1.2,
        });
      }
    });
    for (const id of [...motions.keys()]) {
      if (!racers.some((racer) => racer.id === id)) motions.delete(id);
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      for (const racer of racers) {
        const motion = motions.get(racer.id);
        const element = itemRefs.current.get(racer.id);
        if (!motion || !element) continue;

        motion.x += motion.direction * motion.speed * dt;
        if (motion.x > 106) motion.x = -6;
        else if (motion.x < -6) motion.x = 106;
        element.style.left = `${motion.x}%`;
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [racers]);

  function reverseDirection(racerId: number) {
    const motion = motionRef.current.get(racerId);
    if (motion) motion.direction = motion.direction === 1 ? -1 : 1;
    setDirections((prev) => ({
      ...prev,
      [racerId]: (prev[racerId] ?? 1) === 1 ? -1 : 1,
    }));
  }

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-neon">
            <Leaf className="size-3" /> Pet jungle · {sessionTitle}
          </p>
          <h2 className="display mt-1 text-3xl leading-none text-white">Pet Playground</h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-zinc-400">
            Semua peserta yang punya pet nongkrong di satu area besar. Burung terbang di udara, hewan darat
            berjalan di lantai. Klik pet buat balik arah + lihat aksinya.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold text-zinc-300">
          <span className="size-1.5 rounded-full bg-neon" />
          {racers.length} pet · {flyingCount} terbang · {groundCount} darat
        </span>
      </div>

      <div className="pet-jungle relative overflow-hidden" style={{ height: `${sceneHeight}px` }}>
        <div className="pet-jungle-sky" />
        <div className="pet-jungle-rays" />
        {LEAVES.map((leaf, index) => (
          <span
            key={index}
            className="pet-jungle-leaf"
            style={{
              left: leaf.left,
              top: leaf.top,
              transform: `rotate(${leaf.rotate}) scale(${leaf.scale})`,
              animationDelay: leaf.delay,
            }}
          />
        ))}
        {VINES.map((vine, index) => (
          <span
            key={index}
            className="pet-jungle-vine"
            style={{ left: vine.left, height: vine.height, animationDelay: vine.delay }}
          />
        ))}
        {FIREFLIES.map((firefly, index) => (
          <span
            key={index}
            className="pet-jungle-firefly"
            style={{
              left: firefly.left,
              top: firefly.top,
              animationDelay: firefly.delay,
              width: firefly.size,
              height: firefly.size,
            }}
          />
        ))}
        <div className="pet-jungle-ground" />
        {BUSHES.map((bush, index) => (
          <span
            key={index}
            className="pet-jungle-bush"
            style={{
              left: bush.left,
              bottom: bush.bottom,
              width: bush.width,
              height: bush.height,
              animationDelay: bush.delay,
            }}
          />
        ))}
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/20 to-transparent" />

        {racers.length === 0 && (
          <div className="absolute inset-0 z-10 grid place-items-center px-6">
            <p className="rounded-2xl border border-dashed border-white/10 bg-black/30 px-5 py-4 text-center text-xs text-zinc-500">
              Belum ada peserta dengan pet di sesi ini.
            </p>
          </div>
        )}

        {racers.map((racer) => {
          const slot = slotFor(racer, racers);
          const direction = directions[racer.id] ?? (slot.direction === "right" ? 1 : -1);

          return (
            <div
              key={racer.id}
              ref={(element) => {
                if (element) itemRefs.current.set(racer.id, element);
                else itemRefs.current.delete(racer.id);
              }}
              className="pet-roam-item absolute z-[3] -translate-x-1/2 -translate-y-1/2"
              style={
                {
                  "--pet-start-x": `${slot.x}%`,
                  top: `${slot.top}%`,
                } as CSSProperties
              }
            >
              <div className="flex w-20 flex-col items-center">
                <span
                  className={cn(
                    "hidden max-w-full truncate text-[9px] font-bold sm:block",
                    racer.isMe ? "text-neon" : "text-white/80",
                  )}
                  title={racer.name}
                >
                  {racer.name}
                </span>
                <div className="relative mt-0.5 flex items-center justify-center">
                  <div className={cn("pet-racer", direction === -1 && "pet-facing-left")}>
                    <PetSprite
                      pet={racer.pet ?? "🏸"}
                      size="lg"
                      pose="side"
                      interactive
                      seed={racer.name}
                      variant={racer.petVariant}
                      flying={racer.flying}
                      onClick={() => reverseDirection(racer.id)}
                    />
                  </div>
                </div>
                <span
                  className="hidden max-w-full truncate text-[8px] text-zinc-500 sm:block"
                  title={racer.petName ?? "Pet"}
                >
                  {racer.petName ?? "Pet"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {racers.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 border-t border-white/5 p-3">
          {racers.map((racer) => (
            <span
              key={racer.id}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[9px]",
                racer.isMe
                  ? "border-neon/25 bg-neon/10 text-neon"
                  : "border-white/5 bg-white/[0.03] text-zinc-400",
              )}
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full bg-gradient-to-br",
                  AVATAR_COLORS[racer.avatarColor] ?? AVATAR_COLORS.lime,
                )}
              />
              <span className="font-bold text-zinc-300">{racer.petName ?? "Pet"}</span>
              <span className="text-zinc-600">·</span>
              <span>{racer.name}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="border-t border-white/5 p-6 text-center text-xs text-zinc-600">
          Belum ada peserta dengan pet di sesi ini.
        </p>
      )}
    </section>
  );
}
