import type { Item } from "./types";

function toICSDate(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`;
}

export function itemToVEVENT(item: Item): string {
  const start = toICSDate(item.date);
  const endDate = new Date(new Date(item.date).getTime() + 30 * 60000);
  const end = toICSDate(endDate.toISOString());
  const desc = `${item.org} — ${item.status}. ${item.notes || ""}`.replace(/\n/g, "\\n");
  return [
    "BEGIN:VEVENT",
    `UID:${item.id}@flightboard`,
    `DTSTAMP:${toICSDate(new Date().toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${item.type === "job" ? "Job" : "Exam"} — ${item.title} (${item.org})`,
    `DESCRIPTION:${desc}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${item.title} tomorrow`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${item.title} in 1 hour`,
    "END:VALARM",
    "END:VEVENT",
  ].join("\r\n");
}

export function downloadICS(filename: string, events: string[]) {
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FlightBoard//EN", ...events, "END:VCALENDAR"].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
