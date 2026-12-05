import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const MONTHS_SHORT_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function toUtcDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

export function formatDate(date: string) {
  const d = toUtcDate(date);
  return `${DAYS_ID[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatDateShort(date: string) {
  const d = toUtcDate(date);
  return `${d.getUTCDate()} ${MONTHS_SHORT_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatDateRange(start: string, end: string) {
  if (start === end) return formatDateShort(start);
  const a = toUtcDate(start);
  const b = toUtcDate(end);
  if (a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear()) {
    return `${a.getUTCDate()}–${b.getUTCDate()} ${MONTHS_ID[a.getUTCMonth()]} ${a.getUTCFullYear()}`;
  }
  return `${formatDateShort(start)} – ${formatDateShort(end)}`;
}

export function dateParts(date: string) {
  const d = toUtcDate(date);
  return {
    day: String(d.getUTCDate()).padStart(2, "0"),
    month: MONTHS_SHORT_ID[d.getUTCMonth()].toUpperCase(),
    weekday: DAYS_ID[d.getUTCDay()],
  };
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function futureDate(days = 3) {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

export function daysUntil(date: string) {
  const diff = toUtcDate(date).getTime() - toUtcDate(todayIso()).getTime();
  return Math.round(diff / 86_400_000);
}

export function relativeDay(date: string) {
  const diff = daysUntil(date);
  if (diff === 0) return "Hari ini";
  if (diff === 1) return "Besok";
  if (diff === -1) return "Kemarin";
  if (diff > 1) return `${diff} hari lagi`;
  return `${Math.abs(diff)} hari lalu`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatPoints(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatTime(time: string) {
  return time.slice(0, 5).replace(":", ".");
}

export function timeAgo(value: string) {
  const date = value.includes("T") ? new Date(value) : new Date(`${value.replace(" ", "T")}Z`);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "baru saja";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)} jam lalu`;
  if (seconds < 2_592_000) return `${Math.floor(seconds / 86_400)} hari lalu`;
  return `${Math.floor(seconds / 2_592_000)} bulan lalu`;
}

export function isInternalPath(value: string | null | undefined) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}
