import type { CSSProperties, ReactNode } from "react";
import {
  Plus, X, Search, Trash2, Paperclip, Check, ChevronLeft, ChevronRight,
  Upload, AlertTriangle, Sparkles, Loader2, Key, Archive, Calendar, Bell, Cloud, Grid, LogOut,
} from "lucide-react";

export const COLORS = {
  bg: "#0A0D12", panel: "#12161F", panelAlt: "#171C27", line: "#232A38",
  text: "#E7ECF3", sub: "#8B96A8", amber: "#FFB020", cyan: "#5EEAD4",
  red: "#FF6B6B", green: "#7EE787", purple: "#C4A7FF",
};

export {
  Plus, X, Search, Trash2, Paperclip, Check, ChevronLeft, ChevronRight,
  Upload, AlertTriangle, Sparkles, Loader2, Key, Archive, Calendar, Bell, Cloud, Grid, LogOut,
};

export const inputStyle: CSSProperties = {
  width: "100%", background: COLORS.panelAlt, border: `1px solid ${COLORS.line}`, borderRadius: 4,
  padding: "8px 10px", color: COLORS.text, fontSize: 13.5, outline: "none",
};

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <div style={{ fontSize: 10.5, color: COLORS.sub, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>
      {children}
    </div>
  );
}

const PILL_TONES: Record<string, { bg: string; fg: string }> = {
  sub: { bg: "#1B2130", fg: COLORS.sub },
  amber: { bg: "rgba(255,176,32,0.14)", fg: COLORS.amber },
  cyan: { bg: "rgba(94,234,212,0.14)", fg: COLORS.cyan },
  red: { bg: "rgba(255,107,107,0.14)", fg: COLORS.red },
  green: { bg: "rgba(126,231,135,0.14)", fg: COLORS.green },
  purple: { bg: "rgba(196,167,255,0.14)", fg: COLORS.purple },
};

export function Pill({ children, tone = "sub" }: { children: ReactNode; tone?: keyof typeof PILL_TONES }) {
  const s = PILL_TONES[tone] || PILL_TONES.sub;
  return (
    <span style={{ background: s.bg, color: s.fg, fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: 0.6, padding: "3px 8px", borderRadius: 3, textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

export function statusTone(status: string): keyof typeof PILL_TONES {
  if (["Offer", "Cleared"].includes(status)) return "green";
  if (["Rejected", "Not Cleared", "Withdrawn"].includes(status)) return "red";
  if (["Interview", "Admit Card"].includes(status)) return "amber";
  return "cyan";
}
export function priorityTone(p: string): keyof typeof PILL_TONES {
  return p === "High" ? "red" : p === "Medium" ? "amber" : "sub";
}

export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div style={{ background: COLORS.line, height: 4, borderRadius: 2, overflow: "hidden" }}>
      <div style={{ width: `${pct}%`, height: "100%", background: pct === 100 ? COLORS.green : COLORS.cyan, transition: "width 0.3s ease" }} />
    </div>
  );
}

export function Modal({ title, onClose, children, width = 520 }: { title: string; onClose: () => void; children: ReactNode; width?: number }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-start", justifyContent: "center", zIndex: 50, padding: "40px 16px", overflowY: "auto" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: COLORS.bg, border: `1px solid ${COLORS.line}`, borderRadius: 8, width, maxWidth: "100%", padding: 24 }}>
        <div className="flex items-center justify-between mb-4">
          <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text }}>{title}</div>
          <button onClick={onClose} style={{ color: COLORS.sub }}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
