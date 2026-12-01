import type { Item } from "../lib/types";
import { Countdown } from "./Countdown";
import { COLORS, Pill, ProgressBar, statusTone, priorityTone } from "./ui";

export function progressOf(item: Item) {
  if (!item.plan_steps.length) return 0;
  return Math.round((item.plan_steps.filter((s) => s.done).length / item.plan_steps.length) * 100);
}

export function ItemCard({ item, now, onOpen }: { item: Item; now: number; onOpen: (id: string) => void }) {
  const pct = progressOf(item);
  return (
    <div
      onClick={() => onOpen(item.id)}
      className="cursor-pointer"
      style={{ background: COLORS.panel, border: `1px solid ${COLORS.line}`, borderRadius: 6, padding: 16, display: "flex", flexDirection: "column", gap: 10, transition: "border-color 0.15s ease", opacity: item.archived ? 0.55 : 1 }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = COLORS.cyan + "55")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
    >
      <div className="flex items-start justify-between gap-2">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text }} className="truncate">{item.title}</div>
          <div style={{ fontSize: 12.5, color: COLORS.sub }} className="truncate">{item.org}</div>
        </div>
        <Pill tone={item.type === "job" ? "cyan" : "amber"}>{item.type}</Pill>
      </div>
      <Countdown date={item.date} now={now} />
      <div className="flex items-center gap-2 flex-wrap">
        <Pill tone={statusTone(item.status)}>{item.status}</Pill>
        <Pill tone={priorityTone(item.priority)}>{item.priority}</Pill>
        {item.archived && <Pill tone="purple">Archived</Pill>}
        {item.tags.slice(0, 2).map((t) => <Pill key={t}>{t}</Pill>)}
      </div>
      <div>
        <div className="flex justify-between mb-1" style={{ fontSize: 10.5, color: COLORS.sub, fontFamily: "'JetBrains Mono', monospace" }}>
          <span>PREP PROGRESS</span><span>{pct}%</span>
        </div>
        <ProgressBar pct={pct} />
      </div>
    </div>
  );
}
