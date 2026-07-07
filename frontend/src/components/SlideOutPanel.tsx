"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  risk?: string;
  status?: string;
}

interface SlideOutPanelProps {
  node: GraphNode;
  onClose: () => void;
  onFreeze: (upiId: string) => Promise<any>;
}

const FIR_TEMPLATES: Record<string, string> = {
  "Fraud Ring":
    "Organized criminal ring engaging in digital arrest scams. Multiple victims identified. Network of spoofed phone numbers and mule accounts in use.",
  "Bank Account":
    "Mule account receiving proceeds of cyber fraud. Immediate freezing recommended. Transaction history reveals layering of funds.",
  "Phone Number":
    "Spoofed phone number used to impersonate law enforcement. CDR analysis required to identify actual device location.",
  Victim:
    "Complainant received threatening calls impersonating law enforcement. Demand for immediate payment under threat of digital arrest.",
};

const TYPE_STYLES: Record<string, string> = {
  "Fraud Ring": "bg-rose-100 text-rose-900 border-rose-200",
  "Bank Account": "bg-rose-100 text-rose-900 border-rose-200",
  "Phone Number": "bg-indigo-100 text-indigo-900 border-indigo-200",
  Victim: "bg-emerald-100 text-emerald-900 border-emerald-200",
};

const RISK_STYLES: Record<string, string> = {
  high: "bg-rose-100 text-rose-900",
  medium: "bg-indigo-100 text-indigo-900",
  low: "bg-emerald-100 text-emerald-900",
  unknown: "bg-slate-100 text-slate-600",
};

export default function SlideOutPanel({ node, onClose, onFreeze }: SlideOutPanelProps) {
  const [freezing, setFreezing] = useState(false);
  const [freezeResult, setFreezeResult] = useState<string | null>(null);

  const isBankAccount = node.type === "Bank Account";
  const template = FIR_TEMPLATES[node.type] || FIR_TEMPLATES["Victim"];
  const typeStyle = TYPE_STYLES[node.type] || "bg-slate-100 text-slate-600 border-slate-200";
  const riskStyle = RISK_STYLES[node.risk || "unknown"] || RISK_STYLES.unknown;

  const handleFreeze = async () => {
    if (!isBankAccount) return;
    setFreezing(true);
    const result = await onFreeze(node.label);
    setFreezeResult(result.success ? "Account frozen" : "Failed to freeze");
    setFreezing(false);
  };

  return (
    <>
      {/* Backdrop on mobile */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-30 md:hidden"
        onClick={onClose}
      />

      <motion.div
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="fixed right-0 top-0 bottom-0 w-80 glass-heavy border-l border-white/20 overflow-y-auto z-40 shadow-2xl md:relative md:z-auto"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/40 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Node Details</h2>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </motion.button>
        </div>

        <div className="p-5 space-y-5">
          {/* Identity */}
          <div>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${typeStyle}`}>
              {node.type}
            </span>
            <p className="text-base font-semibold text-slate-800 mt-2">{node.label}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${riskStyle}`}>
                Risk: {node.risk || "unknown"}
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Status: {node.status || "active"}
              </span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-slate-200/30" />

          {/* Legal Summary */}
          <div>
            <h3 className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
              Legal Summary
            </h3>
            <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/30">
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                {template}
              </p>
            </div>
          </div>

          {/* Freeze Action */}
          {isBankAccount && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.button
                onClick={handleFreeze}
                disabled={freezing}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-2.5 px-4 bg-indigo-200 text-indigo-950 border border-indigo-300 rounded-xl text-sm font-medium hover:bg-indigo-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
              >
                {freezing ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Processing…
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                    </svg>
                    Freeze Account
                  </>
                )}
              </motion.button>
              <AnimatePresence>
                {freezeResult && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`text-xs mt-2 text-center font-medium ${
                      freezeResult === "Account frozen" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {freezeResult}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </motion.div>
    </>
  );
}
