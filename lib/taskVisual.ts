import type { Priority } from "@/lib/types";

export const PRI_LABEL: Record<
  Priority,
  { label: string; className: string; barClass: string }
> = {
  low: {
    label: "Low",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    barClass: "bg-emerald-400",
  },
  medium: {
    label: "Medium",
    className: "bg-amber-100 text-amber-900 ring-amber-200",
    barClass: "bg-amber-400",
  },
  high: {
    label: "High",
    className: "bg-rose-100 text-rose-800 ring-rose-200",
    barClass: "bg-rose-400",
  },
};
