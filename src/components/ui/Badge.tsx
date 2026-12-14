import type { ReactNode } from "react";
import { TONE } from "@/lib/tone";
import type { Tone } from "@/types";
import { cn } from "@/utils/cn";

export function StatusDot({ tone, pulse = false, className }: { tone: Tone; pulse?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative inline-block h-2 w-2 shrink-0 rounded-full", TONE[tone].dot, pulse && "pulse-ring", className)}
    />
  );
}

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}

export function Badge({ tone = "neutral", children, dot = false, className }: BadgeProps) {
  const t = TONE[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
        t.bg,
        t.border,
        t.text,
        className
      )}
    >
      {dot ? <StatusDot tone={tone} /> : null}
      {children}
    </span>
  );
}

