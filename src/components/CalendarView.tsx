import { useMemo, useState } from "react";
import type { Item } from "../lib/types";
import { COLORS, ChevronLeft, ChevronRight } from "./ui";

export function CalendarView({ items, onOpen }: { items: Item[]; onOpen: (id: string) => void }) {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const itemsByDay = useMemo(() => {
    const map: Record<number, Item[]> = {};
    items.forEach((item) => {
      const d = new Date(item.date);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        (map[day] = map[day] || []).push(item);
      }
    });
    return map;
  }, [items, year, month]);

  const monthLabel = cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const today = new Date();
  const isToday = (d: number | null) => !!d && today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setCursor(new Date(year, month - 1, 1))} style={{ color: COLORS.sub, padding: 6 }}><ChevronLeft size={18} /></button>
        <div style={{ fontSize: 15, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{monthLabel}</div>
        <button onClick={() => setCursor(new Date(year, month + 1, 1))} style={{ color: COLORS.sub, padding: 6 }}><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-1" style={{ fontSize: 10.5, color: COLORS.sub, fontFamily: "'JetBrains Mono', monospace", textAlign: "center" }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={i}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => (
          <div key={i} style={{ minHeight: 92, borderRadius: 4, border: `1px solid ${isToday(day) ? COLORS.cyan : COLORS.line}`, background: COLORS.panel, padding: 6, opacity: day ? 1 : 0.25 }}>
            {day && (
              <>
                <div style={{ fontSize: 11, color: isToday(day) ? COLORS.cyan : COLORS.sub, fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>{day}</div>
                <div className="flex flex-col gap-1">
                  {(itemsByDay[day] || []).filter((it) => !it.archived).slice(0, 3).map((it) => (
                    <div key={it.id} onClick={() => onOpen(it.id)} className="cursor-pointer"
                      style={{ fontSize: 10, padding: "2px 4px", borderRadius: 3, background: it.type === "job" ? "rgba(94,234,212,0.14)" : "rgba(255,176,32,0.14)", color: it.type === "job" ? COLORS.cyan : COLORS.amber, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {it.title}
                    </div>
                  ))}
                  {(itemsByDay[day] || []).length > 3 && <div style={{ fontSize: 9.5, color: COLORS.sub }}>+{itemsByDay[day].length - 3} more</div>}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
