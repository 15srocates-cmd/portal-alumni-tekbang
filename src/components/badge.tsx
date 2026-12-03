import { cn } from "@/lib/utils";
import { badgeClass } from "@/lib/ui";

type BadgeProps = {
  children: React.ReactNode;
  tone?: "emerald" | "amber" | "slate" | "sky" | "red" | "violet";
  className?: string;
};

const TONES = {
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-800",
  slate: "bg-slate-100 text-slate-700",
  sky: "bg-sky-100 text-sky-700",
  red: "bg-red-100 text-red-700",
  violet: "bg-violet-100 text-violet-700",
};

export function Badge({ children, tone = "slate", className }: BadgeProps) {
  return (
    <span className={cn(badgeClass, TONES[tone], className)}>{children}</span>
  );
}

export function statusTone(status: string) {
  if (status === "PUBLISHED") return "emerald" as const;
  if (status === "DRAFT") return "amber" as const;
  return "slate" as const;
}