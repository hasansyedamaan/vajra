"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Target, Radio, ZoomIn, ZoomOut, Maximize2, Crosshair } from "lucide-react";

interface HotspotDetail {
  city: string;
  fraud_types: string[];
  projected_change_pct: number;
  recommendation: string;
}

interface StateTrend {
  state: string;
  primary_hotspots: string[];
  most_prevalent_fraud: string;
  ica_section: string;
  projected_spike_pct: number;
  spike_region_detail: string;
  recommendation: string;
  hotspots: HotspotDetail[];
}

interface TrendsData {
  generated_at: string;
  states: StateTrend[];
}

interface StateOverlay {
  stateKey: string;
  cx: number;
  cy: number;
  label: string;
  hotspotOffsets: { city: string; dx: number; dy: number }[];
}

const STATE_OVERLAYS: StateOverlay[] = [
  { stateKey: "Delhi", cx: 38, cy: 30, label: "Delhi", hotspotOffsets: [{ city: "New Delhi", dx: 0, dy: 5 }] },
  { stateKey: "Rajasthan", cx: 25, cy: 37, label: "Rajasthan", hotspotOffsets: [{ city: "Jaipur", dx: 5, dy: 3 }, { city: "Udaipur", dx: 4, dy: 8 }] },
  { stateKey: "Uttar Pradesh", cx: 50, cy: 36, label: "Uttar Pradesh", hotspotOffsets: [{ city: "Noida", dx: -5, dy: -4 }, { city: "Agra", dx: 3, dy: 2 }, { city: "Lucknow", dx: 10, dy: 3 }] },
  { stateKey: "Maharashtra", cx: 35, cy: 55, label: "Maharashtra", hotspotOffsets: [{ city: "Mumbai", dx: -6, dy: 4 }, { city: "Pune", dx: -2, dy: 8 }] },
  { stateKey: "Telangana", cx: 48, cy: 62, label: "Telangana", hotspotOffsets: [{ city: "Hyderabad", dx: 2, dy: 3 }, { city: "Warangal", dx: 8, dy: 2 }] },
  { stateKey: "Karnataka", cx: 37, cy: 75, label: "Karnataka", hotspotOffsets: [{ city: "Bengaluru", dx: 2, dy: 4 }, { city: "Mysuru", dx: 0, dy: 8 }] },
];

const FALLBACK_TRENDS: TrendsData = {
  generated_at: new Date().toISOString(),
  states: [
    { state: "Uttar Pradesh", primary_hotspots: ["Noida", "Agra", "Lucknow"], most_prevalent_fraud: "Fraud / Identity Theft / Impersonation (Section 66D IT Act)", ica_section: "IT Act §66D, BNS §318, IPC §419", projected_spike_pct: 18.0, spike_region_detail: "Projected 18% spike in Digital Arrest operations in the NCR region next week based on local cellular routing surges.", recommendation: "Deploy localized awareness SMS alerts to Lucknow & Noida towers immediately.", hotspots: [{ city: "Noida", fraud_types: ["Digital Arrest", "Impersonation"], projected_change_pct: 18.0, recommendation: "Deploy localized awareness SMS alerts" }, { city: "Agra", fraud_types: ["FICN"], projected_change_pct: 12.5, recommendation: "Activate FICN surveillance" }, { city: "Lucknow", fraud_types: ["Digital Arrest"], projected_change_pct: 15.3, recommendation: "Issue Section 66D IT Act warnings" }] },
    { state: "Telangana", primary_hotspots: ["Hyderabad", "Warangal"], most_prevalent_fraud: "Investment & Trading Fraud", ica_section: "IPC §420, IT Act §66C", projected_spike_pct: 22.4, spike_region_detail: "22.4% projected increase in investment fraud reports linked to fake trading apps.", recommendation: "Coordinate with SEBI and TS Cyber Cell.", hotspots: [{ city: "Hyderabad", fraud_types: ["Investment Scams", "Trading App Fraud"], projected_change_pct: 22.4, recommendation: "Coordinate with SEBI" }, { city: "Warangal", fraud_types: ["KYC Fraud"], projected_change_pct: 8.7, recommendation: "Deploy FIU-IND monitoring" }] },
    { state: "Karnataka", primary_hotspots: ["Bengaluru", "Mysuru"], most_prevalent_fraud: "KYC Fraud / Phishing", ica_section: "IT Act §66C, RBI KYC Master Direction 2024", projected_spike_pct: 14.2, spike_region_detail: "14.2% predicted surge in KYC fraud cascade attempts.", recommendation: "Activate CERT-In monitoring for fintech corridor anomalies.", hotspots: [{ city: "Bengaluru", fraud_types: ["KYC Fraud Cascade", "Rental Scams"], projected_change_pct: 14.2, recommendation: "Activate CERT-In monitoring" }, { city: "Mysuru", fraud_types: ["OLX Scams"], projected_change_pct: 6.8, recommendation: "Launch public awareness campaign" }] },
    { state: "Maharashtra", primary_hotspots: ["Mumbai", "Pune"], most_prevalent_fraud: "Customs Impersonation / NDPS Act Threat", ica_section: "NDPS Act §8/21, IT Act §66D", projected_spike_pct: 16.7, spike_region_detail: "16.7% spike projected in Customs-style Digital Arrest scams.", recommendation: "Increased monitoring at Mumbai International Airport.", hotspots: [{ city: "Mumbai", fraud_types: ["Customs Fraud", "Digital Arrest"], projected_change_pct: 16.7, recommendation: "Increased monitoring at airport" }, { city: "Pune", fraud_types: ["Rental Scams"], projected_change_pct: 11.3, recommendation: "Deploy cyber awareness vans" }] },
    { state: "Delhi", primary_hotspots: ["New Delhi"], most_prevalent_fraud: "CBI / Law Enforcement Impersonation", ica_section: "IT Act §66D, BNS §316(2)", projected_spike_pct: 13.8, spike_region_detail: "13.8% increase in law enforcement impersonation rings.", recommendation: "Coordinate multi-agency operation with Delhi Police Cyber Cell.", hotspots: [{ city: "New Delhi", fraud_types: ["Digital Arrest", "CBI Impersonation"], projected_change_pct: 13.8, recommendation: "Coordinate multi-agency operation" }] },
    { state: "Rajasthan", primary_hotspots: ["Jaipur", "Udaipur"], most_prevalent_fraud: "Family Emergency / Emotional Distress Scams", ica_section: "BNS §316(2), DRI Report 2024", projected_spike_pct: 9.4, spike_region_detail: "9.4% projected rise in family emergency variant scams.", recommendation: "Deploy FICN detection units at Attari-Wagah trade route.", hotspots: [{ city: "Jaipur", fraud_types: ["Family Emergency Scams", "FICN"], projected_change_pct: 9.4, recommendation: "Deploy FICN detection units" }, { city: "Udaipur", fraud_types: ["Rental Scams"], projected_change_pct: 5.2, recommendation: "Tourist fraud awareness campaign" }] },
  ],
};

function getHeatColor(pct: number): string {
  if (pct >= 18) return "#F43F5E";
  if (pct >= 14) return "#FB7185";
  if (pct >= 10) return "#A5B4FC";
  return "#E0E7FF";
}

function getHeatBorder(pct: number): string {
  if (pct >= 18) return "bg-rose-500/10 border-rose-500";
  if (pct >= 14) return "bg-indigo-400/20 border-indigo-400";
  if (pct >= 10) return "bg-indigo-300/20 border-indigo-300";
  return "bg-slate-200/30 border-indigo-300";
}

function formatTime(iso: string) {
  try { return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); }
  catch { return "--:--"; }
}

export default function PredictiveGeoMap() {
  const [data, setData] = useState<TrendsData>(FALLBACK_TRENDS);
  const [selected, setSelected] = useState<StateTrend | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [animCycle, setAnimCycle] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/v1/predictive-trends")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setInterval(() => setAnimCycle((p) => (p + 1) % 60), 800);
    return () => clearInterval(t);
  }, [loaded]);

  useEffect(() => {
    const t = setTimeout(() => setImageLoaded(true), 5000);
    return () => clearTimeout(t);
  }, []);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5));
  const handleReset = () => { setZoom(1); setPan({ x: 0, y: 0 }); setSelected(null); };

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as Element)?.closest("[data-map-area]")) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => setIsDragging(false);
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom((z) => Math.max(0.5, Math.min(3, z + (e.deltaY > 0 ? -0.1 : 0.1)))); }
  };

  const trendMap = new Map(data.states.map((s) => [s.state, s]));

  const pulse = animCycle % 2 === 0;

  return (
    <div className="flex flex-col h-full" ref={containerRef}>
      {/* Header */}
      <div className="px-5 py-3 border-b border-slate-200/50 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Crosshair className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">Predictive Geospatial Threat Heatmap</h2>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block animate-pulse" />
              Live &mdash; updated {formatTime(data.generated_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={handleReset} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all" title="Reset view"><Maximize2 className="w-3.5 h-3.5" /></button>
          <button onClick={handleZoomOut} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all" title="Zoom out"><ZoomOut className="w-3.5 h-3.5" /></button>
          <button onClick={handleZoomIn} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all" title="Zoom in"><ZoomIn className="w-3.5 h-3.5" /></button>
          <span className="text-[10px] text-slate-400 font-mono w-8 text-right">{Math.round(zoom * 100)}%</span>
        </div>
      </div>

      {/* Map + Panel */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Map area */}
        <div
          data-map-area
          ref={mapRef}
          className="flex-1 relative overflow-auto cursor-grab active:cursor-grabbing bg-gradient-to-br from-slate-50 via-white to-slate-50"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          style={{ minHeight: 400 }}
        >
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: isDragging ? "none" : "transform 0.15s ease-out",
            }}
            className="w-full h-full flex items-center justify-center p-4"
          >
            <div className="relative w-full max-w-lg" style={{ aspectRatio: "1/1.15" }}>
              {/* Map image */}
              <img
                src="/india_map.png"
                alt="India Map"
                className="w-full h-full object-contain rounded-xl"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageLoaded(true)}
              />

              {/* Overlay SVG — only shown after image loads */}
              {imageLoaded && (
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {STATE_OVERLAYS.map((ov) => {
                    const trend = trendMap.get(ov.stateKey);
                    if (!trend) return null;
                    const pct = trend.projected_spike_pct;
                    const color = getHeatColor(pct);
                    const isSelected = selected?.state === ov.stateKey;
                    const isHovered = hoveredState === ov.stateKey;
                    const r = 4 + (pct / 25) * 4;

                    return (
                      <g
                        key={ov.stateKey}
                        className="pointer-events-auto cursor-pointer"
                        onClick={() => setSelected(isSelected ? null : trend)}
                        onMouseEnter={() => setHoveredState(ov.stateKey)}
                        onMouseLeave={() => setHoveredState(null)}
                      >
                        {/* Glow ring */}
                        <motion.circle
                          cx={ov.cx}
                          cy={ov.cy}
                          r={r * 2}
                          fill={`${color}22`}
                          animate={{ r: [r * 1.6, r * 2.2, r * 1.6], opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 2.5 + pct * 0.05, repeat: Infinity, ease: "easeInOut" }}
                        />
                        {/* Ripple pulse */}
                        <motion.circle
                          cx={ov.cx}
                          cy={ov.cy}
                          r={r}
                          fill="none"
                          stroke={color}
                          strokeWidth={0.4}
                          animate={{ r: [r, r * 2.2], opacity: [0.5, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: pct * 0.02 }}
                        />
                        {/* Main heat blob */}
                        <motion.circle
                          cx={ov.cx}
                          cy={ov.cy}
                          r={r}
                          fill={color}
                          fillOpacity={isHovered ? 0.85 : 0.65}
                          stroke={isSelected ? "#6366F1" : "white"}
                          strokeWidth={isSelected ? 1.2 : 0.8}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 100, damping: 10 }}
                        />
                        {/* Selected pulse ring */}
                        {isSelected && (
                          <motion.circle
                            cx={ov.cx}
                            cy={ov.cy}
                            r={r + 4}
                            fill="none"
                            stroke="#6366F1"
                            strokeWidth={0.5}
                            initial={{ r: r + 1, opacity: 0.6 }}
                            animate={{ r: r + 5, opacity: 0 }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                        )}
                        {/* State label */}
                        <text
                          x={ov.cx}
                          y={ov.cy - r - 2}
                          textAnchor="middle"
                          className={`text-[3.5px] font-bold pointer-events-none ${
                            isSelected ? "fill-indigo-600" : "fill-slate-700"
                          }`}
                        >
                          {ov.label}
                        </text>
                        {/* Percentage badge */}
                        <motion.foreignObject
                          x={ov.cx - 6}
                          y={ov.cy + r + 1}
                          width="12"
                          height="4"
                        >
                          <div
                            className="text-[2.8px] font-bold text-white text-center rounded"
                            style={{ backgroundColor: color, lineHeight: "4px", fontSize: "2.8px" }}
                          >
                            +{pct}%
                          </div>
                        </motion.foreignObject>
                        {/* Animated orbiting dot */}
                        <motion.circle
                          cx={ov.cx}
                          cy={ov.cy}
                          r={1}
                          fill="white"
                          animate={{
                            cx: [ov.cx - 2, ov.cx + 2, ov.cx - 2],
                            cy: [ov.cy - 2, ov.cy + 2, ov.cy - 2],
                          }}
                          transition={{ duration: 3 + (animCycle % 10) * 0.05, repeat: Infinity, ease: "linear" }}
                        />
                        {/* Hotspot indicators */}
                        {trend.primary_hotspots.slice(0, 3).map((city, ci) => {
                          const off = ov.hotspotOffsets[ci] || { dx: (ci - 1) * 5, dy: 5 };
                          return (
                            <g key={city}>
                              <circle
                                cx={ov.cx + off.dx}
                                cy={ov.cy + off.dy}
                                r="0.6"
                                fill={color}
                                opacity={0.8}
                              />
                              <text
                                x={ov.cx + off.dx + 1.2}
                                y={ov.cy + off.dy + 0.5}
                                className="fill-slate-500 text-[2.2px] pointer-events-none"
                              >
                                {city}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              )}

              {/* Loading overlay */}
              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50/80 rounded-xl">
                  <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                </div>
              )}
            </div>
          </div>

          {/* Hint bar */}
          {!isDragging && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[9px] text-slate-400/50 flex items-center gap-1.5 bg-white/80 px-3 py-1 rounded-full border border-slate-100 shadow-sm">
              <Target className="w-2.5 h-2.5" />
              Drag to pan &middot; Ctrl+Scroll to zoom &middot; Click a heat node
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200/50 overflow-y-auto shrink-0">
          <AnimatePresence mode="wait">
            {!selected ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full py-16 px-6 text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                  <Target className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-sm font-medium text-slate-400 mb-1">No Region Selected</p>
                <p className="text-[11px] text-slate-400/60 leading-relaxed">
                  Click any heat node on the map to view predictive intelligence, hotspot breakdown, and recommended actions.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={selected.state}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-5 space-y-4"
              >
                <motion.div
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  className={`rounded-2xl border-2 p-4 ${getHeatBorder(selected.projected_spike_pct)}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-lg font-bold text-slate-800">{selected.state}</p>
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                      className="text-sm font-bold text-rose-700 bg-white px-2.5 py-0.5 rounded-full"
                    >
                      +{selected.projected_spike_pct}%
                    </motion.span>
                  </div>
                    <p className="text-[11px] text-slate-500">
                      <span className="font-semibold">Hotspots:</span> {selected.primary_hotspots.join(", ")}
                  </p>
                </motion.div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Predictive Metric
                  </p>
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100"
                  >
                    {selected.spike_region_detail}
                  </motion.p>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Most Prevalent Fraud</p>
                  <p className="text-[11px] text-slate-700 font-medium">{selected.most_prevalent_fraud}</p>
                  <p className="text-[10px] font-mono text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded inline-block">{selected.ica_section}</p>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Radio className="w-3 h-3" /> Regional Hotspots
                  </p>
                  {selected.hotspots.map((h, i) => (
                    <motion.div
                      key={h.city}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.08 }}
                      className="rounded-xl bg-white border border-slate-200 p-3 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-slate-700">{h.city}</p>
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2 + i * 0.08, type: "spring" }}
                          className="text-[10px] font-bold text-rose-700"
                        >
                          +{h.projected_change_pct}%
                        </motion.span>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-1.5">
                        {h.fraud_types.map((ft) => (
                          <span key={ft} className="text-[8px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">{ft}</span>
                        ))}
                      </div>
                      <p className="text-[9px] text-slate-400/70 leading-relaxed">{h.recommendation}</p>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-xl bg-indigo-50 border border-indigo-200 p-3.5"
                >
                  <p className="text-[10px] font-bold text-indigo-700 flex items-center gap-1 mb-1">
                    <Radio className="w-3 h-3" /> Recommended Action
                  </p>
                  <p className="text-[11px] text-indigo-800 leading-relaxed">{selected.recommendation}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom legend */}
      <div className="shrink-0 px-5 py-2.5 border-t border-slate-200/50 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          {[
            { label: "Critical (18%+)", color: "bg-rose-500" },
            { label: "High (14%+)", color: "bg-indigo-400" },
            { label: "Elevated (10%+)", color: "bg-indigo-300" },
            { label: "Moderate", color: "bg-slate-200" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${l.color} animate-breathe`} />
              <span className="text-[9px] text-slate-500 font-medium">{l.label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-[9px] text-slate-400">{loaded ? `${data.states.length} states tracked` : "Loading..."}</span>
        </div>
      </div>
    </div>
  );
}
