"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TickerAlert {
  id: number;
  type: "digital_arrest" | "ficn" | "fraud_ring";
  title: string;
  location: string;
  description: string;
  code: string;
  timestamp: Date;
}

const ALERT_TEMPLATES: Omit<TickerAlert, "id" | "timestamp">[] = [
  {
    type: "digital_arrest",
    title: "CBI Impersonation Sequence",
    location: "Noida Cyber-cell footprint",
    description:
      "Psychological hook step 2 active — victim engaged in virtual arrest loop. IT Act Section 66D (Cheating by impersonation) invoked.",
    code: "IT Act \u00a766D",
  },
  {
    type: "ficn",
    title: "FICN Distribution Anomaly",
    location: "Agra commercial retail cluster",
    description:
      "Batch anomaly detected in \u20B9500 notes near Sadar Bazaar. Optical shift thread failure confirmed on 12 samples. RBI reference: FICN Alert 2024/09.",
    code: "RBI FICN Alert",
  },
  {
    type: "digital_arrest",
    title: "Customs Fraud Escalation",
    location: "Mumbai International Airport \u2014 tracing",
    description:
      "Victim transferred \u20B93.2L to 'verification account'. NDPS Act threat used to coerce compliance. Parallel report filed at 1930.",
    code: "NDPS Act \u00a78/21",
  },
  {
    type: "fraud_ring",
    title: "Shell Company Network Mapped",
    location: "Delhi-Gurgaon corridor",
    description:
      "22 mule accounts linked to 3 fake current accounts. \u20B98.7Cr moved through layering cycle. FIU-IND reference generated.",
    code: "FIU-IND Alert",
  },
  {
    type: "ficn",
    title: "High Denomination Seizure",
    location: "Lucknow wholesale market",
    description:
      "37 counterfeit \u20B9500 notes seized during routine inspection. Watermark discrepancy and security thread absence confirmed on all samples.",
    code: "IPC \u00a7489-B",
  },
  {
    type: "digital_arrest",
    title: "KYC Fraud Cascade",
    location: "Bengaluru fintech corridor",
    description:
      "Fraudsters used stolen OTP data to drain 14 accounts. RBI circular on 'Limited KYC' mode bypassed. CERT-In notified.",
    code: "CERT-In Alert",
  },
  {
    type: "fraud_ring",
    title: "Rental Property Scam Network",
    location: "Pune \u2014 Hinjewadi IT hub",
    description:
      "Fake rental listings used to collect advance payments via UPI. 43 victims identified. Funds routed through 6 intermediary accounts.",
    code: "BNS \u00a7318",
  },
  {
    type: "ficn",
    title: "Border Seizure Alert",
    location: "Attari-Wagah trade route",
    description:
      "Consignment of 250 counterfeit \u20B9200 notes intercepted. Packaging consistent with Pakistan-origin FICN syndicate pattern.",
    code: "DRI Report",
  },
  {
    type: "digital_arrest",
    title: "Family Emergency Variant",
    location: "Jaipur residential clusters",
    description:
      "New variant detected — caller spoofs son/daughter's number. Emotional distress script deployed. 7 calls traced to同一 number.",
    code: "BNS \u00a7316(2)",
  },
  {
    type: "fraud_ring",
    title: "Investment Fraud Platform",
    location: "Hyderabad tech hub",
    description:
      "Fake trading app lured 200+ victims. Promise of 300% returns in 7 days. SEBI registered entity name spoofed.",
    code: "SEBI Alert",
  },
  {
    type: "ficn",
    title: "ATM Deposit Anomaly",
    location: "Varanasi banking corridor",
    description:
      "Pattern detected: 19 deposits of fake \u20B9500 notes across 6 ATMs in 48 hours. Suspect visuals shared with UP Police Cyber Cell.",
    code: "UIDAI Alert",
  },
  {
    type: "digital_arrest",
    title: "OLX / Quickr Scam Loop",
    location: "Chennai \u2014 online marketplace",
    description:
      "Fake buyer sends payment-screenshot and demands 'refundable deposit' for delivery. 112 complaints registered in 72 hours.",
    code: "IT Act \u00a766C",
  },
];

const SEVERITY_CONFIG: Record<
  string,
  { dot: string; badge: string; label: string; border: string }
> = {
  digital_arrest: {
    dot: "bg-rose-500",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    label: "Digital Arrest",
    border: "border-l-rose-400",
  },
  ficn: {
    dot: "bg-rose-500",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    label: "FICN Alert",
    border: "border-l-rose-400",
  },
  fraud_ring: {
    dot: "bg-indigo-400",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    label: "Fraud Ring",
    border: "border-l-indigo-400",
  },
};

export default function ThreatTicker() {
  const [alerts, setAlerts] = useState<TickerAlert[]>([]);
  const [paused, setPaused] = useState(false);
  const nextId = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushAlert = useCallback(() => {
    const template =
      ALERT_TEMPLATES[nextId.current % ALERT_TEMPLATES.length];
    const alert: TickerAlert = {
      ...template,
      id: nextId.current,
      timestamp: new Date(),
    };
    nextId.current += 1;
    setAlerts((prev) => [alert, ...prev].slice(0, 25));
  }, []);

  useEffect(() => {
    pushAlert();
    const interval = setInterval(() => {
      if (!paused) pushAlert();
    }, 4500 + Math.random() * 2000);
    timerRef.current = interval;
    return () => clearInterval(interval);
  }, [paused, pushAlert]);

  return (
    <div
      className="flex flex-col h-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200/50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          <h2 className="text-sm font-semibold text-slate-800">
            Live Threat Ticker
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {alerts.length} events
          </span>
          {paused && (
            <span className="text-[10px] text-slate-400 font-medium">
              PAUSED
            </span>
          )}
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="popLayout" initial={false}>
          {alerts.map((alert, i) => {
            const cfg = SEVERITY_CONFIG[alert.type];
            return (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{
                  duration: 0.35,
                  ease: [0.25, 0.46, 0.45, 0.94],
                }}
                className="mx-3 mt-3"
              >
                <div className={`rounded-xl border-r border-t border-b border-slate-200 border-l-4 ${cfg.border} bg-white p-3.5 shadow-sm hover:shadow-md transition-shadow duration-200`}>
                  <div className="flex items-start justify-between mb-1.5">
                    <span className="text-sm font-medium text-slate-800">
                      {alert.title}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ml-2 ${cfg.badge}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">
                    {alert.location}
                  </p>
                  <p className="text-xs text-slate-400/80 leading-relaxed line-clamp-2">
                    {alert.description}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-slate-400/50 font-mono">
                      {alert.timestamp.toLocaleTimeString()}
                    </span>
                    <span className="text-[10px] font-semibold text-indigo-700">
                      {alert.code}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {alerts.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center space-y-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 mx-auto flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
              </div>
              <p className="text-xs text-slate-400">
                Awaiting telemetry...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
