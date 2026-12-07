export type SessionFineStatus = "unpaid" | "paid" | "waived";

export const FINE_STATUS_LABELS: Record<SessionFineStatus, string> = {
  unpaid: "Belum bayar",
  paid: "Lunas",
  waived: "Dibebaskan",
};

export const FINE_STATUS_STYLES: Record<SessionFineStatus, string> = {
  unpaid: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  paid: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  waived: "border-sky-400/30 bg-sky-400/10 text-sky-300",
};
