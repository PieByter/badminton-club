"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Crown, Flag, Leaf, Play, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { PetSprite } from "@/components/pets";
import { buttonStyles } from "@/components/ui";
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

type RaceResult = {
  id: number;
  duration: number;
  delay: number;
  finishLeft: number;
  place: number;
};

type Phase = "ready" | "racing" | "finished";

const COLUMNS = 4;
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
  const total = band.length;
  const columns = Math.min(COLUMNS, Math.max(1, total));
  const rows = Math.max(1, Math.ceil(total / columns));
  const column = index % columns;
  const row = Math.floor(index / columns);
  const top = racer.flying
    ? rows === 1
      ? 30
      : 22 + (row / (rows - 1)) * 16
    : rows === 1
      ? 76
      : 70 + (row / (rows - 1)) * 12;
  return {
    startLeft: 4 + column * (columns === 1 ? 0 : 8.2),
    finishLeft: 70 + column * (columns === 1 ? 0 : 8),
    top,
  };
}

export function PetJungle({
  racers,
  sessionTitle,
}: {
  racers: PetRacer[];
  sessionTitle: string;
}) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [results, setResults] = useState<RaceResult[] | null>(null);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const flyingRacers = racers.filter((racer) => racer.flying);
  const groundRacers = racers.filter((racer) => !racer.flying);
  const airRows = Math.max(1, Math.ceil(flyingRacers.length / COLUMNS));
  const groundRows = Math.max(1, Math.ceil(groundRacers.length / COLUMNS));
  const sceneHeight = Math.max(300, (airRows + groundRows) * 48 + 80);
  const laneTops = [
    ...Array.from({ length: flyingRacers.length > 0 ? airRows : 0 }, (_, index) =>
      airRows === 1 ? 30 : 22 + (index / (airRows - 1)) * 16,
    ),
    ...Array.from({ length: groundRacers.length > 0 ? groundRows : 0 }, (_, index) =>
      groundRows === 1 ? 76 : 70 + (index / (groundRows - 1)) * 12,
    ),
  ];
  const winner = racers.find((racer) => racer.id === winnerId) ?? null;
  const resultMap = new Map((results ?? []).map((result) => [result.id, result]));
  const canRace = racers.length >= 2;

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    };
  }, []);

  function clearTimers() {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }

  function beginRace() {
    const generated = racers.map((racer) => {
      const slot = slotFor(racer, racers);
      return {
        id: racer.id,
        duration: 2600 + Math.random() * 2200,
        delay: Math.random() * 500,
        finishLeft: slot.finishLeft,
        place: 0,
      } satisfies RaceResult;
    });
    const sorted = [...generated].sort(
      (a, b) => a.duration + a.delay - (b.duration + b.delay),
    );
    sorted.forEach((result, index) => {
      result.place = index + 1;
    });

    setResults(generated);
    setWinnerId(sorted[0]?.id ?? null);
    setPhase("racing");
    const duration = Math.max(...generated.map((result) => result.duration + result.delay)) + 220;
    timers.current.push(window.setTimeout(() => setPhase("finished"), duration));
  }

  function startRace() {
    if (!canRace || phase === "racing") return;
    clearTimers();
    setPhase("ready");
    setResults(null);
    setWinnerId(null);
    if (phase === "ready") {
      beginRace();
      return;
    }
    timers.current.push(window.setTimeout(beginRace, 420));
  }

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-neon">
            <Leaf className="size-3" /> Pet jungle · {sessionTitle}
          </p>
          <h2 className="display mt-1 text-3xl leading-none text-white">Jungle Sprint</h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-zinc-400">
            Semua peserta yang punya pet kumpul di hutan. Burung terbang di udara, hewan darat berjalan di
            lantai. Klik pet buat lihat aksinya, lalu mulai lomba lari.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {winner && phase === "finished" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10px] font-bold text-amber-200">
              <Trophy className="size-3.5" /> {winner.name} · {winner.petName ?? "Shuttle Rookie"} juara!
            </span>
          )}
          <button
            type="button"
            onClick={startRace}
            disabled={!canRace || phase === "racing"}
            className={cn(
              "disabled:cursor-not-allowed disabled:opacity-50",
              buttonStyles.primary,
            )}
          >
            {phase === "finished" ? <RotateCcw className="size-3.5" /> : <Play className="size-3.5" />}
            {phase === "racing" ? "Lomba berjalan..." : phase === "finished" ? "Lomba lagi" : "Mulai lomba"}
          </button>
          {!canRace && (
            <p className="text-[10px] text-zinc-600">Minimal 2 peserta dengan pet untuk memulai lomba.</p>
          )}
        </div>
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

        {laneTops.map((top, index) => (
          <div key={index} className="pet-jungle-lane" style={{ top: `${top}%` }} />
        ))}
        <div className="pet-jungle-start-line" />
        <div className="pet-jungle-finish-line" />
        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/10 bg-black/35 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-white/60">
          Start
        </span>
        <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/35 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-white/60">
          <Flag className="size-2.5" /> Finish
        </span>

        {racers.map((racer, index) => {
          const slot = slotFor(racer, racers);
          const result = resultMap.get(racer.id);
          const moving = Boolean(result && (phase === "racing" || phase === "finished"));
          const left = moving && result ? result.finishLeft : slot.startLeft;
          const place = phase === "finished" ? result?.place : undefined;
          const isWinner = phase === "finished" && racer.id === winnerId;

          return (
            <div
              key={racer.id}
              className="absolute z-[3] -translate-x-1/2 -translate-y-1/2 transition-[left] ease-out"
              style={{
                left: `${left}%`,
                top: `${slot.top}%`,
                transitionDuration: phase === "racing" && result ? `${result.duration}ms` : "420ms",
                transitionDelay: phase === "racing" && result ? `${result.delay}ms` : "0ms",
              }}
            >
              <div className="flex w-16 flex-col items-center">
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
                  {isWinner && (
                    <Crown className="absolute -top-3 left-1/2 z-10 size-3.5 -translate-x-1/2 fill-amber-300 text-amber-300 drop-shadow" />
                  )}
                  <div
                    className={cn(
                      "pet-racer",
                      phase === "ready" && "pet-racer-idle",
                      phase === "racing" && "pet-racer-running",
                      isWinner && "pet-racer-winner",
                    )}
                    style={
                      phase === "ready"
                        ? ({
                            "--pet-roam": `${16 + (index % 3) * 6}px`,
                            animationDuration: `${4.4 + (index % 4) * 0.65}s`,
                            animationDelay: `${(index % 6) * -0.7}s`,
                          } as CSSProperties)
                        : undefined
                    }
                  >
                    <PetSprite
                      pet={racer.pet ?? "🏸"}
                      size="md"
                      pose="side"
                      interactive
                      seed={racer.name}
                      variant={racer.petVariant}
                      flying={racer.flying}
                    />
                  </div>
                  {place && place <= 3 && (
                    <span className="absolute -right-3 -top-2 text-[10px]">
                      {place === 1 ? "🥇" : place === 2 ? "🥈" : "🥉"}
                    </span>
                  )}
                </div>
                <span className="hidden max-w-full truncate text-[8px] text-zinc-500 sm:block" title={racer.petName ?? "Shuttle Rookie"}>
                  {racer.petName ?? "Shuttle Rookie"}
                </span>
              </div>
            </div>
          );
        })}

        {phase === "finished" && winner && (
          <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center px-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-black/55 px-3 py-1 text-[10px] font-bold text-amber-200 backdrop-blur">
              <Sparkles className="size-3" /> {winner.petName ?? "Shuttle Rookie"} milik {winner.name} menang!
            </span>
          </div>
        )}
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
              <span className="font-bold text-zinc-300">{racer.petName ?? "Shuttle Rookie"}</span>
              <span className="text-zinc-600">·</span>
              <span>{racer.name}</span>
              {!racer.pet && <span className="text-[8px] uppercase tracking-wide text-zinc-600">no pet</span>}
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
