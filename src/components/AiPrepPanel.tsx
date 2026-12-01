import { useState } from "react";
import type { AiSettings, Item } from "../lib/types";
import { generatePrepPlan, type AiPrepResult } from "../lib/ai";
import { COLORS, FieldLabel, Sparkles, Loader2 } from "./ui";

export function AiPrepPanel({
  item,
  aiSettings,
  onApply,
  onNeedSettings,
}: {
  item: Item;
  aiSettings: AiSettings | null;
  onApply: (result: AiPrepResult) => void;
  onNeedSettings: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiPrepResult | null>(null);

  const generate = async () => {
    if (!aiSettings || !aiSettings.apiKey) { onNeedSettings(); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const r = await generatePrepPlan(aiSettings, item);
      setResult(r);
    } catch (e: any) {
      setError(e.message || "Something went wrong calling the API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: COLORS.panel, border: `1px solid ${COLORS.purple}44`, borderRadius: 6, padding: 18 }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2"><Sparkles size={15} color={COLORS.purple} /><FieldLabel>AI prep assistant</FieldLabel></div>
        <button onClick={generate} disabled={loading}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 4, border: `1px solid ${COLORS.purple}`, color: COLORS.purple, fontSize: 12.5, opacity: loading ? 0.6 : 1 }}>
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {loading ? "Thinking…" : "Generate prep plan"}
        </button>
      </div>
      {error && <div style={{ color: COLORS.red, fontSize: 12.5, marginBottom: 8 }}>{error}</div>}
      {result && (
        <div className="flex flex-col gap-3">
          <div style={{ fontSize: 13, color: COLORS.text, lineHeight: 1.5 }}>{result.summary}</div>
          <ul style={{ fontSize: 13, color: COLORS.sub, paddingLeft: 18, lineHeight: 1.6 }}>
            {(result.steps || []).map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          <button onClick={() => { onApply(result); setResult(null); }}
            style={{ alignSelf: "flex-start", padding: "7px 14px", borderRadius: 4, border: "none", background: COLORS.purple, color: "#1A0F2E", fontSize: 12.5, fontWeight: 600 }}>
            Add these steps to checklist
          </button>
        </div>
      )}
      {!result && !error && !loading && (
        <div style={{ fontSize: 12.5, color: COLORS.sub, fontStyle: "italic" }}>Generates a tailored study/prep checklist for this specific item.</div>
      )}
    </div>
  );
}
