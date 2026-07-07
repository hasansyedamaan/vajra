"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Alert {
  id: string;
  type: string;
  location: string;
  confidence: number;
  amount: number;
  description: string;
  timestamp: string;
  severity: string;
}

interface LiveAlertFeedProps {
  alerts: Alert[];
  onAlert: (alert: Alert) => void;
}

const SEVERITY_STYLES: Record<string, { chip: string; dot: string }> = {
  critical: { chip: "bg-rose-100 text-rose-900 border-rose-200", dot: "bg-rose-500" },
  high: { chip: "bg-rose-100 text-rose-900 border-rose-200", dot: "bg-rose-500" },
  medium: { chip: "bg-indigo-100 text-indigo-900 border-indigo-200", dot: "bg-indigo-400" },
  low: { chip: "bg-emerald-100 text-emerald-900 border-emerald-200", dot: "bg-emerald-500" },
};

function getSeverityStyle(severity: string, confidence: number) {
  if (SEVERITY_STYLES[severity]) return SEVERITY_STYLES[severity];
  if (confidence > 90) return SEVERITY_STYLES.critical;
  if (confidence > 70) return SEVERITY_STYLES.high;
  if (confidence > 50) return SEVERITY_STYLES.medium;
  return SEVERITY_STYLES.low;
}

function SkeletonAlerts() {
  return (
    <div className="p-3 space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="rounded-xl border border-slate-200/30 p-4 space-y-2.5" style={{ animationDelay: `${i * 0.15}s` }}>
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 rounded-full skeleton-line" />
            <div className="h-5 w-12 rounded-full skeleton-line" />
          </div>
          <div className="h-3 w-36 rounded-full skeleton-line" />
          <div className="h-3 w-full rounded-full skeleton-line" />
          <div className="flex items-center justify-between">
            <div className="h-2.5 w-16 rounded-full skeleton-line" />
            <div className="h-3 w-20 rounded-full skeleton-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LiveAlertFeed({ alerts, onAlert }: LiveAlertFeedProps) {
  const wsRef = useRef<WebSocket | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.hostname}:8000/ws/alerts`;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    function connect() {
      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log("Alert WebSocket connected");
        };

        ws.onmessage = (event) => {
          try {
            const alert = JSON.parse(event.data);
            onAlert(alert);
          } catch {
            // ignore non-JSON messages
          }
        };

        ws.onclose = () => {
          reconnectTimer = setTimeout(connect, 5000);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch {
        reconnectTimer = setTimeout(connect, 5000);
      }
    }

    connect();

    return () => {
      clearTimeout(reconnectTimer);
      if (wsRef.current) wsRef.current.close();
    };
  }, [onAlert]);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [alerts]);

  return (
    <div ref={feedRef} className="overflow-y-auto h-[calc(100%-2.6rem)]">
      {alerts.length === 0 && <SkeletonAlerts />}

      <AnimatePresence mode="popLayout">
        {alerts.map((alert) => {
          const style = getSeverityStyle(alert.severity, alert.confidence);
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="mx-3 mt-3 first:mt-3"
            >
              <div className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm hover:shadow-md transition-shadow duration-200 border-l-4 ${alert.severity === "critical" || alert.severity === "high" ? "border-l-rose-400" : alert.severity === "medium" ? "border-l-indigo-400" : "border-l-emerald-400"}`}>
                <div className="flex items-start justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    <span className="text-sm font-medium text-slate-900">{alert.type}</span>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${style.chip}`}>
                    {alert.confidence}%
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-1 pl-3.5">{alert.location}</p>
                <p className="text-xs text-slate-600 line-clamp-2 pl-3.5 leading-relaxed">{alert.description}</p>
                <div className="flex items-center justify-between mt-2 pl-3.5">
                  <span className="text-[10px] text-slate-400">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-xs text-slate-900 font-semibold">
                    ₹{alert.amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
