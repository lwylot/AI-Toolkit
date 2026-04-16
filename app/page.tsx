"use client";

import { useState, useEffect, useRef } from "react";
import { TOOLS, Tool } from "@/lib/tools";

export default function Home() {
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<{ tool: string; result: string; ts: number }[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("ai_history");
    if (stored) setHistory(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (activeTool) {
      const f: Record<string, string> = {};
      activeTool.fields.forEach((field) => (f[field.name] = ""));
      setFields(f);
      setOutput("");
      setImageUrls([]);
    }
  }, [activeTool]);

  const handleRun = async () => {
    if (!activeTool) return;
    setLoading(true);
    setOutput("");
    setImageUrls([]);

    try {
      if (activeTool.type === "image") {
        const res = await fetch("/api/imagine", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: fields.prompt, style: fields.style }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setImageUrls(data.urls || []);
      } else {
        const prompt = activeTool.buildPrompt(fields);
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setOutput(data.result);

        const entry = { tool: activeTool.label, result: data.result, ts: Date.now() };
        const newHistory = [entry, ...history].slice(0, 20);
        setHistory(newHistory);
        localStorage.setItem("ai_history", JSON.stringify(newHistory));
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Błąd";
      setOutput("❌ " + msg);
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#08080f",
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      color: "#e2e8f0",
    }}>
      <header style={{
        borderBottom: "1px solid #14141f",
        padding: "0 32px",
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(8,8,15,0.95)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "linear-gradient(135deg, #00ff88, #00b8ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16,
          }}>⚡</div>
          <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.4px" }}>AI Toolkit</span>
          <span style={{
            fontSize: 10, background: "#1a1a2e", border: "1px solid #2a2a4e",
            color: "#6060a0", padding: "2px 7px", borderRadius: 20, fontWeight: 600,
          }}>BETA</span>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {activeTool && (
            <button onClick={() => setActiveTool(null)} style={{
              background: "none", border: "1px solid #1e1e2e", color: "#666",
              padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13,
            }}>← Wróć</button>
          )}
          <button onClick={() => setShowHistory(!showHistory)} style={{
            background: showHistory ? "#1a1a2e" : "none",
            border: "1px solid #1e1e2e", color: "#666",
            padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13,
          }}>
            Historia ({history.length})
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
        {showHistory && (
          <div style={{
            background: "#0f0f1a", border: "1px solid #1e1e2e",
            borderRadius: 14, padding: 20, marginBottom: 28,
          }}>
            <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 14 }}>📋 Historia generacji</div>
            {history.length === 0 ? (
              <div style={{ color: "#444", fontSize: 13 }}>Brak historii.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {history.slice(0, 5).map((h, i) => (
                  <div key={i} style={{
                    background: "#0a0a12", borderRadius: 8, padding: "10px 14px",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    cursor: "pointer", border: "1px solid #1a1a2a",
                  }} onClick={() => { setOutput(h.result); setShowHistory(false); }}>
                    <div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#6060a0" }}>{h.tool}</span>
                      <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>{h.result.slice(0, 80)}…</div>
                    </div>
                    <span style={{ fontSize: 11, color: "#333" }}>{new Date(h.ts).toLocaleTimeString("pl")}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!activeTool ? (
          <>
            <div style={{ marginBottom: 36 }}>
              <h1 style={{
                fontSize: 40, fontWeight: 900, margin: 0, letterSpacing: "-1.5px",
                background: "linear-gradient(135deg, #fff 40%, #444)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              }}>Twoje narzędzia AI</h1>
              <p style={{ color: "#444", marginTop: 10, fontSize: 15 }}>
                7 narzędzi do tworzenia treści i obrazów · wszystko po polsku
              </p>
            </div>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: 16,
            }}>
              {TOOLS.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onClick={() => setActiveTool(tool)} />
              ))}
            </div>
          </>
        ) : (
          <ToolWorkspace
            tool={activeTool}
            fields={fields}
            setFields={setFields}
            output={output}
            imageUrls={imageUrls}
            loading={loading}
            copied={copied}
            onRun={handleRun}
            onCopy={handleCopy}
            outputRef={outputRef}
          />
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        * { scrollbar-width: thin; scrollbar-color: #1e1e2e transparent; }
        input, textarea { transition: border-color 0.2s; }
        input:focus, textarea:focus { border-color: #3a3a6e !important; outline: none; }
        input::placeholder, textarea::placeholder { color: #2a2a3e; }
      `}</style>
    </div>
  );
}

function ToolCard({ tool, onClick }: { tool: Tool; onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "#0f0f1a" : "#0b0b14",
        border: "1px solid " + (hovered ? tool.color + "40" : "#14141f"),
        borderRadius: 16, padding: "22px", cursor: "pointer",
        transition: "all 0.2s",
        transform: hovered ? "translateY(-3px)" : "none",
        boxShadow: hovered ? "0 12px 40px " + tool.color + "10" : "none",
        position: "relative", overflow: "hidden",
      }}
    >
      {hovered && (
        <div style={{
          position: "absolute", top: -30, right: -30,
          width: 100, height: 100,
          background: "radial-gradient(circle, " + tool.color + "18, transparent 70%)",
          pointerEvents: "none",
        }} />
      )}
      {tool.type === "image" && (
        <div style={{
          position: "absolute", top: 14, right: 14,
          background: "#1a0a00", border: "1px solid #fb923c20",
          color: "#fb923c", fontSize: 10, padding: "2px 7px",
          borderRadius: 20, fontWeight: 700,
        }}>REPLICATE</div>
      )}
      <div style={{ fontSize: 30, marginBottom: 12 }}>{tool.icon}</div>
      <div style={{ fontWeight: 700, fontSize: 15, color: "#fff", marginBottom: 5 }}>{tool.label}</div>
      <div style={{ fontSize: 13, color: "#555", lineHeight: 1.5 }}>{tool.description}</div>
      <div style={{
        marginTop: 16, fontSize: 12, color: tool.color,
        fontWeight: 600, display: "flex", alignItems: "center", gap: 5,
      }}>
        Otwórz narzędzie
        <span style={{ transition: "transform 0.2s", transform: hovered ? "translateX(3px)" : "none", display: "inline-block" }}>→</span>
      </div>
    </div>
  );
}

function ToolWorkspace({
  tool, fields, setFields, output, imageUrls,
  loading, copied, onRun, onCopy, outputRef,
}: {
  tool: Tool;
  fields: Record<string, string>;
  setFields: (f: Record<string, string>) => void;
  output: string;
  imageUrls: string[];
  loading: boolean;
  copied: boolean;
  onRun: () => void;
  onCopy: () => void;
  outputRef: React.RefObject<HTMLDivElement | null>;
}) {
  const isFilled = tool.fields.some((f) => fields[f.name]?.trim());

  return (
    <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 24 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <span style={{ fontSize: 28 }}>{tool.icon}</span>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" }}>{tool.label}</h2>
            <p style={{ margin: 0, fontSize: 12, color: "#555" }}>{tool.description}</p>
          </div>
        </div>

        {tool.fields.map((field) => (
          <div key={field.name} style={{ marginBottom: 14 }}>
            <label style={{
              display: "block", fontSize: 11, fontWeight: 700,
              color: "#666", marginBottom: 5,
              textTransform: "uppercase", letterSpacing: "0.6px",
            }}>{field.label}</label>
            <input
              value={fields[field.name] || ""}
              onChange={(e) => setFields({ ...fields, [field.name]: e.target.value })}
              placeholder={field.placeholder}
              onKeyDown={(e) => e.key === "Enter" && isFilled && !loading && onRun()}
              style={{
                width: "100%", boxSizing: "border-box",
                background: "#0f0f1a", border: "1px solid #1e1e2e",
                borderRadius: 10, padding: "10px 13px",
                color: "#e2e8f0", fontSize: 13, outline: "none",
                fontFamily: "inherit",
              }}
            />
          </div>
        ))}

        <button
          onClick={onRun}
          disabled={loading || !isFilled}
          style={{
            width: "100%", padding: "13px",
            background: (!isFilled || loading) ? "#0f0f1a" : "linear-gradient(135deg, " + tool.color + ", " + tool.color + "aa)",
            border: "1px solid " + ((!isFilled || loading) ? "#1e1e2e" : tool.color + "60"),
            borderRadius: 11, color: (!isFilled || loading) ? "#444" : "#000",
            fontWeight: 800, fontSize: 14, cursor: (!isFilled || loading) ? "not-allowed" : "pointer",
            marginTop: 6, transition: "all 0.2s",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            fontFamily: "inherit",
          }}>
          {loading ? <><Spinner /> {tool.type === "image" ? "Generuję obraz…" : "Generuję…"}</> : "⚡ Generuj " + (tool.type === "image" ? "obraz" : "treść")}
        </button>

        {tool.type === "image" && (
          <div style={{
            marginTop: 14, padding: 12, background: "#0f0a00",
            border: "1px solid #2a1a0020", borderRadius: 10, fontSize: 12, color: "#666",
          }}>
            💡 Wymaga <strong style={{ color: "#fb923c" }}>REPLICATE_API_TOKEN</strong> w <code>.env.local</code>
          </div>
        )}
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#555", textTransform: "uppercase", letterSpacing: "0.6px" }}>Wynik</span>
          {output && (
            <button onClick={onCopy} style={{
              background: copied ? "#00ff8815" : "#0f0f1a",
              border: "1px solid " + (copied ? "#00ff88" : "#1e1e2e"),
              color: copied ? "#00ff88" : "#666",
              padding: "4px 12px", borderRadius: 7, cursor: "pointer",
              fontSize: 12, fontWeight: 600, fontFamily: "inherit",
            }}>{copied ? "✓ Skopiowano" : "📋 Kopiuj"}</button>
          )}
        </div>

        <div ref={outputRef} style={{
          background: "#0b0b14", border: "1px solid #14141f",
          borderRadius: 14, padding: "18px 20px",
          minHeight: 480, maxHeight: 580, overflowY: "auto",
          fontSize: 14, lineHeight: 1.8,
          color: (output || imageUrls.length) ? "#ccc" : "#2a2a3a",
          whiteSpace: "pre-wrap",
        }}>
          {loading && tool.type !== "image" && <Skeleton />}
          {loading && tool.type === "image" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 200, gap: 12 }}>
              <Spinner size={32} />
              <div style={{ color: "#555", fontSize: 13 }}>Generuję obraz… (~10–15s)</div>
            </div>
          )}
          {!loading && imageUrls.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {imageUrls.map((url, i) => (
                <div key={i}>
                  <img src={url} alt={"generated-" + i} style={{ borderRadius: 10, maxWidth: "100%", display: "block" }} />
                  <a href={url} download style={{ display: "block", textAlign: "center", marginTop: 8, fontSize: 12, color: "#fb923c", textDecoration: "none" }}>⬇ Pobierz</a>
                </div>
              ))}
            </div>
          )}
          {!loading && !imageUrls.length && (output || "Wynik pojawi się tutaj po kliknięciu Generuj…")}
        </div>
      </div>
    </div>
  );
}

function Spinner({ size = 16 }: { size?: number }) {
  return (
    <div style={{
      width: size, height: size,
      border: "2px solid #2a2a3e", borderTopColor: "#6060a0",
      borderRadius: "50%", animation: "spin 0.7s linear infinite",
    }} />
  );
}

function Skeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {[100, 85, 92, 78, 88, 60].map((w, i) => (
        <div key={i} style={{
          height: 13, borderRadius: 4,
          background: "linear-gradient(90deg, #1a1a2a 25%, #22223a 50%, #1a1a2a 75%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.4s infinite",
          width: w + "%",
        }} />
      ))}
    </div>
  );
}
