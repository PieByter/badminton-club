"use client";

import { useEffect, useId } from "react";
import type { Container, Engine, ISourceOptions } from "@tsparticles/engine";
import { getBannerTheme } from "@/lib/banners";

let enginePromise: Promise<Engine> | null = null;

async function getParticlesEngine(): Promise<Engine> {
  if (!enginePromise) {
    enginePromise = (async () => {
      const [{ tsParticles }, { loadSlim }] = await Promise.all([
        import("@tsparticles/engine"),
        import("@tsparticles/slim"),
      ]);
      await loadSlim(tsParticles);
      return tsParticles;
    })();
  }
  return enginePromise;
}

const PARTICLE_OPTIONS: Record<string, ISourceOptions> = {
  grass: {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 36,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: 26, density: { enable: true } },
      color: { value: ["#d9f99d", "#86efac", "#fef08a"] },
      opacity: {
        value: { min: 0.15, max: 0.8 },
        animation: { enable: true, speed: 1, sync: false },
      },
      size: {
        value: { min: 1, max: 2.6 },
        animation: { enable: true, speed: 2, sync: false },
      },
      move: {
        enable: true,
        speed: { min: 0.15, max: 0.55 },
        direction: "none",
        random: true,
        outModes: { default: "out" },
      },
      life: {
        duration: { sync: false, value: { min: 3, max: 7 } },
        count: 0,
      },
      shape: { type: "circle" },
    },
  },
  blackhole: {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 36,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: 42, density: { enable: true } },
      color: { value: ["#f5f3ff", "#e9d5ff", "#bae6fd", "#fef3c7"] },
      opacity: {
        value: { min: 0.12, max: 0.85 },
        animation: { enable: true, speed: 0.7, sync: false },
      },
      size: { value: { min: 0.8, max: 2.4 } },
      move: {
        enable: true,
        speed: { min: 0.1, max: 0.35 },
        direction: "none",
        random: true,
        outModes: { default: "out" },
      },
      shape: { type: "circle" },
    },
  },
  aurora: {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 30,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: 18, density: { enable: true } },
      color: { value: ["#6ee7b7", "#67e8f9", "#c4b5fd"] },
      opacity: {
        value: { min: 0.1, max: 0.5 },
        animation: { enable: true, speed: 0.5, sync: false },
      },
      size: { value: { min: 1, max: 3.5 } },
      move: {
        enable: true,
        speed: { min: 0.15, max: 0.45 },
        direction: "none",
        random: true,
        outModes: { default: "out" },
      },
      shape: { type: "circle" },
    },
  },
  sakura: {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 36,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: 18, density: { enable: true } },
      color: { value: ["#fecdd3", "#fda4af", "#f9a8d4"] },
      opacity: {
        value: { min: 0.35, max: 0.85 },
        animation: { enable: true, speed: 0.4, sync: false },
      },
      size: { value: { min: 2, max: 4.5 } },
      move: {
        enable: true,
        speed: { min: 0.35, max: 0.85 },
        direction: "bottom",
        straight: false,
        outModes: { default: "out" },
      },
      rotate: {
        animation: { enable: true, speed: 4, sync: false },
        direction: "random",
      },
      shape: { type: "circle" },
    },
  },
  sparkle: {
    fullScreen: { enable: false },
    detectRetina: true,
    fpsLimit: 40,
    background: { color: { value: "transparent" } },
    particles: {
      number: { value: 30, density: { enable: true } },
      color: { value: ["#ffffff", "#bae6fd", "#e9d5ff", "#fef08a"] },
      opacity: {
        value: { min: 0.1, max: 0.9 },
        animation: { enable: true, speed: 1.5, sync: false },
      },
      size: {
        value: { min: 0.8, max: 3.2 },
        animation: { enable: true, speed: 3, sync: false },
      },
      move: {
        enable: true,
        speed: { min: 0.1, max: 0.4 },
        direction: "none",
        random: true,
        outModes: { default: "out" },
      },
      shape: { type: "star" },
    },
  },
};

export function BannerParticles({ theme }: { theme: string }) {
  const rawId = useId();
  const id = `banner-particles-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const config = getBannerTheme(theme);
  const options = config.particles ? PARTICLE_OPTIONS[config.key] : undefined;

  useEffect(() => {
    if (!options) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let container: Container | undefined;

    void (async () => {
      try {
        const engine = await getParticlesEngine();
        if (cancelled) return;
        container = await engine.load({ id, options });
        if (cancelled) {
          container?.destroy();
          container = undefined;
        }
      } catch {
        // Banner tetap tampil tanpa partikel kalau engine gagal dimuat.
      }
    })();

    return () => {
      cancelled = true;
      container?.destroy();
      container = undefined;
    };
  }, [id, options]);

  if (!options) return null;

  return <div id={id} aria-hidden className="pointer-events-none absolute inset-0 [&>canvas]:!size-full" />;
}
