"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building,
  MapPin,
  ShieldAlert,
  Search,
  ArrowRight,
  Globe,
  Hash,
  AlertTriangle,
  CheckCircle,
  Crosshair,
  Skull,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

interface TraceResult {
  payment_id: string;
  bank_name: string;
  branch_name: string;
  ifsc_code: string;
  state: string;
  city: string;
  pincode: string;
  risk_level: "LOW" | "HIGH" | "CRITICAL";
  threat_reason: string;
  coordinates: { lat: number; lng: number };
}

const TRACING_PHRASES = [
  "Decrypting UTR payload...",
  "Querying NPCI settlement ledger...",
  "Resolving IFSC routing path...",
  "Tracing beneficiary branch node...",
  "Geolocating destination coordinates...",
  "Cross-referencing fraud watchlist...",
  "Finalizing forensic trace...",
];

function riskConfig(level: string) {
  switch (level) {
    case "CRITICAL":
      return {
        label: "CRITICAL",
        bg: "bg-rose-100 border-rose-200",
        badge: "bg-rose-100 text-rose-900",
        icon: Skull,
        text: "text-rose-900",
        accent: "text-rose-600",
        dot: "bg-rose-500",
      };
    case "HIGH":
      return {
        label: "HIGH",
        bg: "bg-indigo-100 border-indigo-200",
        badge: "bg-indigo-100 text-indigo-900",
        icon: AlertTriangle,
        text: "text-indigo-900",
        accent: "text-indigo-600",
        dot: "bg-indigo-400",
      };
    default:
      return {
        label: "LOW",
        bg: "bg-emerald-100 border-emerald-200",
        badge: "bg-emerald-100 text-emerald-900",
        icon: CheckCircle,
        text: "text-emerald-900",
        accent: "text-emerald-600",
        dot: "bg-emerald-500",
      };
  }
}

export default function LivePaymentTracer() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<"idle" | "tracing" | "result" | "error">("idle");
  const [result, setResult] = useState<TraceResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [traceHistory, setTraceHistory] = useState<TraceResult[]>([]);

  const handleTrace = async () => {
    const cleaned = query.trim();
    if (!cleaned) {
      setErrorMsg("Enter a UTR or Payment ID");
      return;
    }

    setPhase("tracing");
    setResult(null);
    setErrorMsg("");

    const advancePhrase = setInterval(() => {
      setPhraseIndex((p) => (p + 1) % TRACING_PHRASES.length);
    }, 600);

    try {
      const res = await fetch("http://localhost:8001/api/v1/trace-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_id: cleaned }),
      });

      clearInterval(advancePhrase);

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Trace failed" }));
        throw new Error(err.detail || `Server returned ${res.status}`);
      }

      const data: TraceResult = await res.json();
      setResult(data);
      setPhase("result");
      setTraceHistory((prev) => [data, ...prev].slice(0, 10));
    } catch (e: any) {
      clearInterval(advancePhrase);
      setErrorMsg(e.message || "Trace failed");
      setPhase("error");
    }
  };

  const handleReset = () => {
    setPhase("idle");
    setResult(null);
    setErrorMsg("");
    setPhraseIndex(0);
  };

  const risk = result ? riskConfig(result.risk_level) : null;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Crosshair className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Payment Geo-Tracer</h2>
            <p className="text-[10px] text-slate-400">National Financial Switch UTR Forensics</p>
          </div>
        </div>
        {phase !== "idle" && (
          <button
            onClick={handleReset}
            className="text-[10px] px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> New Trace
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <AnimatePresence mode="wait">
          {/* ── IDLE ── */}
          {phase === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Enter UTR or Payment ID
                </label>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleTrace();
                  }}
                  placeholder="e.g. UTR-9999-DARREST"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 transition-all duration-200 font-mono tracking-wide"
                />
                {errorMsg && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> {errorMsg}
                  </p>
                )}
              </div>

              <button
                onClick={handleTrace}
                disabled={!query.trim()}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-200 text-indigo-950 text-sm font-semibold hover:bg-indigo-300 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                Trace Payment
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[9px] text-slate-400/60 mb-2 font-medium uppercase tracking-wider">
                  Demo Scenarios
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { label: "Digital Arrest Mule", utr: "UTR-9999-DARREST", risk: "CRITICAL", color: "text-rose-600" },
                    { label: "FICN Distribution Node", utr: "UTR-5555-FICN", risk: "HIGH", color: "text-indigo-600" },
                    { label: "Safe Transaction", utr: "UTR-1111-SAFE", risk: "LOW", color: "text-emerald-600" },
                  ].map((s) => (
                    <button
                      key={s.utr}
                      onClick={() => setQuery(s.utr)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors text-left"
                    >
                      <span className="text-[10px] font-medium text-slate-700">{s.label}</span>
                      <span className="text-[9px] font-mono text-slate-400 flex items-center gap-2">
                        {s.utr}
                        <span className={`font-bold ${s.color}`}>{s.risk}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {traceHistory.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-[9px] text-slate-400/60 mb-1.5 font-medium uppercase tracking-wider">
                    Recent Traces
                  </p>
                  {traceHistory.slice(0, 3).map((h, i) => (
                    <button
                      key={`${h.payment_id}-${i}`}
                      onClick={() => { setResult(h); setPhase("result"); }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors text-left"
                    >
                      <span className="text-[10px] font-mono text-slate-700">{h.payment_id}</span>
                      <span className="text-[9px] text-slate-400">{h.bank_name} &middot; {h.city}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* ── TRACING ── */}
          {phase === "tracing" && (
            <motion.div
              key="tracing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-8 gap-4"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-14 h-14 rounded-full border-[3px] border-slate-200 border-t-indigo-500"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-1 w-12 h-12 rounded-full border-2 border-slate-100 border-b-indigo-300"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Search className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-700 font-mono tracking-wide">
                {TRACING_PHRASES[phraseIndex]}
              </p>
              <div className="w-48 h-1 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-300 via-indigo-500 to-indigo-300"
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <motion.span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── ERROR ── */}
          {phase === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-center space-y-2">
                <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
                <p className="text-sm font-semibold text-rose-900">Trace Failed</p>
                <p className="text-xs text-rose-700">{errorMsg}</p>
              </div>
              <button
                onClick={handleReset}
                className="w-full px-5 py-3 rounded-xl bg-slate-100 text-slate-500 text-sm font-medium hover:bg-slate-200 transition-all"
              >
                Try Again
              </button>
            </motion.div>
          )}

          {/* ── RESULT ── */}
          {phase === "result" && result && risk && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Risk banner */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 12 }}
                className={`rounded-2xl border-2 p-4 ${risk.bg}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <risk.icon className={`w-6 h-6 ${risk.accent}`} />
                    <div>
                      <p className={`text-xs font-bold ${risk.text}`}>
                        {result.risk_level === "CRITICAL"
                          ? "Fraud Mule Account Detected"
                          : result.risk_level === "HIGH"
                          ? "Suspicious Distributor Node"
                          : "Account Verified — Safe"}
                      </p>
                      <p className={`text-[10px] ${risk.text} opacity-80`}>
                        {result.payment_id}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${risk.badge}`}>
                    {result.risk_level}
                  </span>
                </div>
              </motion.div>

              {/* 2x2 grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Institution */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-slate-600" />
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                      Beneficiary Bank
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-slate-900">{result.bank_name}</p>
                    <p className="text-xs text-slate-600">{result.branch_name}</p>
                    <p className="text-[10px] font-mono text-slate-500">{result.ifsc_code}</p>
                  </div>
                </motion.div>

                {/* Geospatial */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-slate-600" />
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                      Destination (Geo)
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-slate-900">
                      {result.city}, {result.state}
                    </p>
                    <p className="text-xs text-slate-600">Pincode: {result.pincode}</p>
                    <p className="text-[10px] font-mono text-slate-500">
                      {result.coordinates.lat.toFixed(4)}, {result.coordinates.lng.toFixed(4)}
                    </p>
                  </div>
                </motion.div>

                {/* Threat Details */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.26 }}
                  className={`rounded-2xl border p-4 space-y-2 sm:col-span-2 ${
                    result.risk_level === "CRITICAL"
                      ? "border-rose-200 bg-rose-50"
                      : result.risk_level === "HIGH"
                      ? "border-indigo-200 bg-indigo-50"
                      : "border-emerald-200 bg-emerald-50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className={`w-4 h-4 ${risk.accent}`} />
                    <span className={`text-[9px] font-bold uppercase tracking-wider ${risk.text}`}>
                      Threat Assessment
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${risk.text} opacity-90`}>
                    {result.threat_reason}
                  </p>
                  <div className={`pt-2 border-t ${result.risk_level === "CRITICAL" ? "border-rose-200" : result.risk_level === "HIGH" ? "border-indigo-200" : "border-emerald-200"}`}>
                    <p className={`text-[10px] font-bold ${risk.text}`}>
                      {result.risk_level === "CRITICAL"
                        ? "Recommended: Immediate Section 102 CrPC freeze request to Branch Manager. Coordinate with local Cyber Cell for raid."
                        : result.risk_level === "HIGH"
                        ? "Recommended: File Suspicious Transaction Report (STR) with FIU-IND. Monitor linked accounts for 72 hours."
                        : "No action required. Transaction pattern matches legitimate retail profile."}
                    </p>
                  </div>
                </motion.div>

                {/* Map Card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.34 }}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 sm:col-span-2"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-600" />
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                      Physical Location
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-slate-900">{result.branch_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {result.city}, {result.state} — {result.pincode}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400">
                          {result.coordinates.lat.toFixed(4)}°N, {result.coordinates.lng.toFixed(4)}°E
                        </p>
                      </div>
                      <div className="w-16 h-16 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-indigo-600" />
                      </div>
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${result.coordinates.lat},${result.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 text-[10px] font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    View on Google Maps
                  </a>
                </motion.div>
              </div>

              <p className="text-[9px] text-center text-slate-400/50 pt-1">
                Traced via NPCI Mock Switch &middot; Data for demonstration purposes only
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
