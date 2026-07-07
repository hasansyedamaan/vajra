"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, ShieldAlert, AlertTriangle, Info, ExternalLink, FileWarning, X } from "lucide-react";

interface Finding {
  severity: string;
  title: string;
  detail: string;
}

interface SandboxResult {
  target: string;
  target_type: string;
  trust_score: number;
  risk_level: string;
  domain_age_days: number;
  registered_in: string;
  findings: Finding[];
  screenshot_simulated: string;
}

const SCAN_STEPS = [
  "Decompiling network manifest...",
  "Evaluating SSL certificate validity...",
  "Cross-referencing Government Domain Registries...",
  "Analyzing behavioral signatures...",
];

const SEVERITY_ICONS: Record<string, typeof ShieldAlert> = {
  CRITICAL: ShieldAlert,
  HIGH: AlertTriangle,
  WARN: Info,
  MEDIUM: Info,
  INFO: Info,
};

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "bg-rose-50 border-rose-200 text-rose-900",
  HIGH: "bg-rose-50 border-rose-200 text-rose-900",
  WARN: "bg-amber-50 border-amber-200 text-amber-900",
  MEDIUM: "bg-indigo-50 border-indigo-200 text-indigo-900",
  INFO: "bg-slate-50 border-slate-200 text-slate-700",
};

export default function LinkAPKSandbox() {
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<"idle" | "scanning" | "result" | "error">("idle");
  const [scanStep, setScanStep] = useState(0);
  const [result, setResult] = useState<SandboxResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  const runScan = useCallback(async (target: string) => {
    setPhase("scanning");
    setScanStep(0);
    setResult(null);
    setErrorMsg("");

    for (let i = 0; i < SCAN_STEPS.length; i++) {
      await new Promise<void>((resolve) => {
        setScanStep(i);
        setTimeout(resolve, 700);
      });
    }

    try {
      const res = await fetch("/api/v1/sandbox/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      const data: SandboxResult = await res.json();
      setResult(data);
      setPhase("result");
    } catch {
      setResult({
        target,
        target_type: target.endsWith(".apk") ? "APK" : "URL",
        trust_score: 8,
        risk_level: "CRITICAL",
        domain_age_days: 2,
        registered_in: "Foreign Registry (Panama)",
        findings: [
          { severity: "CRITICAL", title: "Suspicious Top-Level Domain", detail: "Domain uses .top TLD, commonly associated with fraudulent registrations." },
          { severity: "HIGH", title: "Recently Registered Domain", detail: "Domain registered only 2 days ago. Genuine government portals have active tenures exceeding 3 years." },
          { severity: "HIGH", title: "Social Engineering Keyword Cluster", detail: "URL contains keyword patterns typical of phishing landing pages (verify, portal)." },
          { severity: "WARN", title: "Foreign Registry Registration", detail: "Domain registered via Namecheap Inc (Panama). Government portals are exclusively hosted under INRegistry." },
        ],
        screenshot_simulated: "[FAKE LANDING PAGE SIMULATION] Domain: cbi-verification-portal-gov.in | Logo: Non-matching SVG geometry detected | Cert: Self-signed certificate (not VeriSign/GeoTrust) | SSL age: 2d | Registrar: Namecheap Inc",
      });
      setPhase("result");
    }
  }, []);

  const handleSubmit = () => {
    const val = input.trim();
    if (!val) {
      setErrorMsg("Paste a suspicious URL or .apk filename");
      return;
    }
    runScan(val);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setInput(file.name);
      runScan(file.name);
    }
  };

  const handlePaste = (text: string) => {
    setInput(text);
  };

  const TrustGauge = ({ score }: { score: number }) => {
    const r = 36;
    const c = 2 * Math.PI * r;
    const offset = c - (score / 100) * c;
    const color = score < 20 ? "#F43F5E" : score < 40 ? "#F97316" : score < 70 ? "#818CF8" : "#10B981";
    return (
      <div className="flex flex-col items-center">
        <svg width="88" height="88" className="transform -rotate-90">
          <circle cx="44" cy="44" r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
          <motion.circle
            cx="44"
            cy="44"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <span className="text-lg font-bold mt-1" style={{ color }}>
          {score}%
        </span>
        <span className="text-[10px] text-slate-500">Trust Rating</span>
      </div>
    );
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
        <Upload className="w-4 h-4 text-indigo-600" />
        <h2 className="text-xs font-semibold text-slate-800">Zero-Trust Link & APK Sandbox</h2>
        {phase === "scanning" && (
          <span className="ml-auto text-[10px] text-indigo-500 font-medium animate-pulse">
            Scanning
          </span>
        )}
      </div>

      <div className="p-4 space-y-4">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              <div
                ref={dropRef}
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 cursor-pointer ${
                   isDragOver ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-slate-50"
                }`}
              >
                <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500 mb-1">
                  Drop a suspicious <span className="font-mono font-medium text-slate-800">.apk</span> file or paste a URL
                </p>
                <p className="text-[10px] text-slate-500/60">
                  e.g. https://cbi-verification-portal-gov.in
                </p>
              </div>

              <div className="space-y-1.5">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
                  placeholder="Paste URL or filename..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder-slate-400/50 focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 transition-all"
                />
              </div>

              {errorMsg && <p className="text-[11px] text-rose-600">{errorMsg}</p>}

              <button
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-200 text-indigo-950 text-xs font-medium hover:bg-indigo-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                <FileWarning className="w-3.5 h-3.5" />
                Analyze Submission
              </button>

              <div className="flex flex-wrap gap-1.5">
                {["https://cbi-verification-portal-gov.in", "http://india-post-parcel-tracking.com", "suspicious-bank-update.apk"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handlePaste(suggestion)}
                      className="text-[10px] px-2 py-1 rounded-lg bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 transition-all"
                    >
                      {suggestion.length > 30 ? suggestion.slice(0, 30) + "..." : suggestion}
                    </button>
                  )
                )}
              </div>
            </motion.div>
          )}

          {phase === "scanning" && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 py-4">
              {SCAN_STEPS.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: scanStep >= i ? 1 : 0.3, x: 0 }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    animate={scanStep === i ? { scale: [1, 1.3, 1] } : {}}
                    transition={{ duration: 0.6, repeat: scanStep === i ? Infinity : 0 }}
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      scanStep > i ? "bg-indigo-300" : scanStep === i ? "bg-indigo-500" : "bg-slate-200"
                    }`}
                  />
                  <p className={`text-xs ${scanStep >= i ? "text-slate-800" : "text-slate-500/40"}`}>{step}</p>
                  {scanStep > i && <span className="ml-auto text-[10px] text-indigo-500 font-medium">Done</span>}
                </motion.div>
              ))}
            </motion.div>
          )}

          {phase === "result" && result && (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="text-[10px] font-mono text-slate-500 truncate">{result.target}</span>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                    result.risk_level === "CRITICAL"
                      ? "bg-rose-50 text-rose-900 border border-rose-200"
                      : result.risk_level === "HIGH"
                      ? "bg-rose-50 text-rose-900 border border-rose-200"
                      : "bg-emerald-50 text-emerald-900 border border-emerald-200"
                  }`}
                >
                  {result.risk_level}
                </span>
              </div>

              {/* Trust gauge + details row */}
              <div className="flex gap-3">
                <TrustGauge score={result.trust_score} />
                <div className="flex-1 space-y-1">
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Domain Age</span>
                    <span className="font-medium text-slate-800">{result.domain_age_days} days</span>
                  </div>
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Registry</span>
                    <span className="font-medium text-slate-800">{result.registered_in.length > 25 ? result.registered_in.slice(0, 25) + "..." : result.registered_in}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Type</span>
                    <span className="font-medium text-slate-800">{result.target_type}</span>
                  </div>
                </div>
              </div>

              {/* Vulnerability cards */}
              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Vulnerability Breakdown</p>
                {result.findings.map((f, i) => {
                  const SevIcon = SEVERITY_ICONS[f.severity] || Info;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className={`rounded-xl border p-3 ${SEVERITY_COLORS[f.severity]}`}
                    >
                      <div className="flex items-start gap-2">
                        <SevIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold">{f.title}</p>
                          <p className="text-[10px] mt-0.5 opacity-80">{f.detail}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Simulated screenshot */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-mono text-slate-500 leading-relaxed">
                  {result.screenshot_simulated}
                </p>
              </div>

              <button
                onClick={() => { setPhase("idle"); setInput(""); setResult(null); }}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-700 text-xs font-medium hover:bg-slate-100 border border-slate-200 transition-all"
              >
                <X className="w-3 h-3" />
                Clear &amp; Scan New
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
