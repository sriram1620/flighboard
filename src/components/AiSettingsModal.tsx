import { useState } from "react";
import type { AiSettings } from "../lib/types";
import { PROVIDER_DEFAULTS } from "../lib/ai";
import { COLORS, FieldLabel, inputStyle, Modal } from "./ui";

export function AiSettingsModal({
  initial,
  onSave,
  onClose,
}: {
  initial: AiSettings | null;
  onSave: (s: AiSettings) => void;
  onClose: () => void;
}) {
  const [provider, setProvider] = useState<AiSettings["provider"]>(initial?.provider || "anthropic");
  const [baseUrl, setBaseUrl] = useState(initial?.baseUrl || PROVIDER_DEFAULTS.anthropic.baseUrl);
  const [model, setModel] = useState(initial?.model || PROVIDER_DEFAULTS.anthropic.model);
  const [apiKey, setApiKey] = useState(initial?.apiKey || "");

  const switchProvider = (p: AiSettings["provider"]) => {
    setProvider(p);
    setBaseUrl(PROVIDER_DEFAULTS[p].baseUrl);
    setModel(PROVIDER_DEFAULTS[p].model);
  };

  return (
    <Modal title="AI provider settings" onClose={onClose} width={560}>
      <div className="flex flex-col gap-3">
        <div style={{ fontSize: 13, color: COLORS.sub, lineHeight: 1.5 }}>
          Calls go straight from your browser to the provider you pick. Kept only in this browser's session storage — cleared when you close the tab.
        </div>
        <div style={{ fontSize: 12, color: COLORS.amber, lineHeight: 1.5, background: "rgba(255,176,32,0.08)", border: `1px solid ${COLORS.amber}33`, borderRadius: 4, padding: 10 }}>
          A key typed into a browser page is visible in that page's network requests. Use a personal, low-limit key.
        </div>
        <div>
          <FieldLabel>Provider</FieldLabel>
          <div className="flex flex-col gap-2">
            {(Object.entries(PROVIDER_DEFAULTS) as [AiSettings["provider"], typeof PROVIDER_DEFAULTS.anthropic][]).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => switchProvider(key)}
                style={{ textAlign: "left", padding: "8px 12px", borderRadius: 4, border: `1px solid ${provider === key ? COLORS.purple : COLORS.line}`, background: provider === key ? "rgba(196,167,255,0.1)" : "transparent", color: provider === key ? COLORS.purple : COLORS.text, fontSize: 13 }}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>
        <div><FieldLabel>Base URL</FieldLabel><input style={inputStyle} value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} /></div>
        <div><FieldLabel>Model</FieldLabel><input style={inputStyle} value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. gpt-4o-mini, llama-3.3-70b-versatile, gemini-2.0-flash" /></div>
        <div><FieldLabel>API key</FieldLabel><input style={inputStyle} type="password" placeholder="paste key..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} /></div>
        <div style={{ fontSize: 11.5, color: COLORS.sub }}>
          Free options: Groq and OpenRouter both offer free-tier models via the OpenAI-compatible option; Google AI Studio gives a free Gemini key.
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <button onClick={onClose} style={{ padding: "8px 16px", borderRadius: 4, border: `1px solid ${COLORS.line}`, color: COLORS.sub, fontSize: 13 }}>Cancel</button>
          <button onClick={() => onSave({ provider, baseUrl, model, apiKey })} style={{ padding: "8px 16px", borderRadius: 4, border: "none", background: COLORS.purple, color: "#1A0F2E", fontSize: 13, fontWeight: 600 }}>
            Save for this session
          </button>
        </div>
      </div>
    </Modal>
  );
}
