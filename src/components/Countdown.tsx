import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { COLORS } from "./ui";

export function useTick() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function useCountdownParts(targetISO: string, now: number) {
  const diff = new Date(targetISO).getTime() - now;
  const overdue = diff < 0;
  const abs = Math.abs(diff);
  return {
    overdue,
    d: Math.floor(abs / 86400000),
    h: Math.floor((abs % 86400000) / 3600000),
    m: Math.floor((abs % 3600000) / 60000),
    s: Math.floor((abs % 60000) / 1000),
  };
}
const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ date, now, compact }: { date: string; now: number; compact?: boolean }) {
  const c = useCountdownParts(date, now);
  const color = c.overdue ? COLORS.red : c.d <= 2 ? COLORS.amber : COLORS.cyan;
  return (
    <div style={{ fontFamily: "'JetBrains Mono', monospace" }} className="flex items-baseline gap-1">
      <span style={{ color, fontWeight: 700, fontSize: compact ? 13 : 20, letterSpacing: 0.5 }}>
        {c.overdue ? "T+" : "T–"}
        {c.d > 0 ? `${c.d}d ` : ""}
        {pad(c.h)}:{pad(c.m)}:{pad(c.s)}
      </span>
      {c.overdue && <AlertTriangle size={compact ? 11 : 14} color={COLORS.red} />}
    </div>
  );
}
