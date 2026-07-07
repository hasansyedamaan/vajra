"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import { scaleLinear } from "d3-scale";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import { Crosshair, TrendingUp, Clock, MapPin, Activity, Loader2, AlertTriangle, Target, Radio, ShieldAlert } from "lucide-react";

const GEO_URL =
  "https://cdn.jsdelivr.net/gh/udit-001/india-maps-data@ef25ebc/topojson/india.json";

interface StateInfo {
  value: number;
  fraud: string;
  ica: string;
}

interface HotspotCoord {
  name: string;
  coords: [number, number];
  city: string;
}

const STATE_DATA: Record<string, StateInfo> = {
  "Uttar Pradesh": {
    value: 11097,
    fraud: "Identity Theft / Impersonation (Sec 66D IT Act)",
    ica: "IT Act §66D, BNS §318",
  },
  Telangana: {
    value: 5024,
    fraud: "Investment & Trading Fraud (Fake Trading Apps)",
    ica: "IPC §420, IT Act §66C",
  },
  Karnataka: {
    value: 5839,
    fraud: "KYC Fraud / Phishing Cascade",
    ica: "IT Act §66C, RBI KYC MD 2024",
  },
  Maharashtra: {
    value: 3800,
    fraud: "Customs Impersonation / NDPS Act Threat",
    ica: "NDPS Act §8/21, IT Act §66D",
  },
  "Andhra Pradesh": {
    value: 2900,
    fraud: "Phishing / Vishing Rings",
    ica: "IT Act §66D",
  },
  Delhi: {
    value: 2100,
    fraud: "Law Enforcement Impersonation (CBI Variant)",
    ica: "BNS §316(2), IT Act §66D",
  },
  Rajasthan: {
    value: 1200,
    fraud: "Family Emergency / Emotional Distress Scams",
    ica: "BNS §316(2), DRI Report 2024",
  },
  "Tamil Nadu": {
    value: 1500,
    fraud: "Loan App / Instant Credit Fraud",
    ica: "IT Act §66C, RBI Ombudsman Scheme",
  },
  "West Bengal": {
    value: 1100,
    fraud: "FICN Circulation / Job Scam Networks",
    ica: "IPC §489B, IT Act §66D",
  },
  Gujarat: {
    value: 900,
    fraud: "Real Estate / Investment Fraud",
    ica: "IPC §420, RERA Act",
  },
  "Madhya Pradesh": {
    value: 750,
    fraud: "SIM Swap / OTP Interception",
    ica: "IT Act §66C, TRAI Directives",
  },
  Haryana: {
    value: 620,
    fraud: "OLX / Rental Scam Rings",
    ica: "IT Act §66D",
  },
  Bihar: {
    value: 800,
    fraud: "Digital Arrest Variant (Courier/Police)",
    ica: "BNS §316, IT Act §66D",
  },
  Punjab: {
    value: 540,
    fraud: "KYC / Banking Credential Harvesting",
    ica: "RBI KYC MD 2024, IT Act §66C",
  },
  Odisha: {
    value: 480,
    fraud: "Phishing / Lottery Scam",
    ica: "IT Act §66D",
  },
  Kerala: {
    value: 600,
    fraud: "UPI Fraud / Payment Reversal Scam",
    ica: "IT Act §66C, NPCI Guidelines",
  },
  Assam: {
    value: 350,
    fraud: "Job Scam / Tea Garden Recruitment Fraud",
    ica: "IPC §420",
  },
  Jharkhand: {
    value: 420,
    fraud: "Digital Arrest (Courier Variant)",
    ica: "BNS §316, IT Act §66D",
  },
  Chhattisgarh: {
    value: 310,
    fraud: "Loan App / Instant Credit Fraud",
    ica: "IT Act §66C",
  },
  Uttarakhand: {
    value: 250,
    fraud: "Phishing / OTP Scam",
    ica: "IT Act §66D",
  },
  "Himachal Pradesh": {
    value: 180,
    fraud: "OLX / Property Rental Scam",
    ica: "IT Act §66D",
  },
  Goa: {
    value: 120,
    fraud: "Casino Betting / Investment Fraud",
    ica: "IPC §420",
  },
  "Jammu and Kashmir": {
    value: 200,
    fraud: "Impersonation / Militant Funding Scam",
    ica: "UAPA §17, IT Act §66D",
  },
  Manipur: {
    value: 90,
    fraud: "Phishing / Fake Job Notifications",
    ica: "IT Act §66D",
  },
  Meghalaya: {
    value: 80,
    fraud: "Fake Loan Apps",
    ica: "IT Act §66C",
  },
  Tripura: {
    value: 70,
    fraud: "Phishing / Vishing",
    ica: "IT Act §66D",
  },
  Nagaland: {
    value: 60,
    fraud: "Fake Job Recruitment",
    ica: "IPC §420",
  },
  Mizoram: {
    value: 50,
    fraud: "Phishing",
    ica: "IT Act §66D",
  },
  Sikkim: {
    value: 40,
    fraud: "Online Gambling / Betting",
    ica: "IPC §420",
  },
  Arunachal: {
    value: 30,
    fraud: "Phishing Attempts",
    ica: "IT Act §66D",
  },
};

const HOTSPOTS: HotspotCoord[] = [
  { name: "Noida Pulse", coords: [77.31, 28.57], city: "Noida" },
  { name: "Hyderabad Pulse", coords: [78.48, 17.38], city: "Hyderabad" },
  { name: "Bengaluru Pulse", coords: [77.59, 12.97], city: "Bengaluru" },
];

const colorScale = scaleLinear<string>()
  .domain([0, 4000, 12000])
  .range(["#EEF2FF", "#C7D2FE", "#6366F1"]);

function formatNum(n: number): string {
  return n.toLocaleString("en-IN");
}

function getHeatColor(value: number): string {
  if (value === 0) return "#F8FAFC";
  return colorScale(value);
}

function getHeatBadge(value: number): string {
  if (value >= 10000) return "bg-rose-100 text-rose-900";
  if (value >= 5000) return "bg-rose-100 text-rose-900";
  if (value >= 2000) return "bg-indigo-100 text-indigo-900";
  if (value >= 800) return "bg-slate-100 text-slate-600";
  return "bg-slate-100 text-slate-500";
}

function getSeverityLabel(value: number): string {
  if (value >= 10000) return "CRITICAL";
  if (value >= 5000) return "HIGH";
  if (value >= 2000) return "ELEVATED";
  if (value >= 800) return "LOW";
  return "SAFE";
}

interface HotspotCity {
  name: string;
  fraud: string;
  cases: number;
}

const STATE_HOTSPOTS: Record<string, HotspotCity[]> = {
  "Uttar Pradesh": [
    { name: "Noida", fraud: "Digital Arrest / Impersonation", cases: 4200 },
    { name: "Agra", fraud: "FICN Circulation", cases: 2300 },
    { name: "Lucknow", fraud: "Digital Arrest Variant", cases: 1800 },
  ],
  Telangana: [
    { name: "Hyderabad", fraud: "Investment Scams / Trading App", cases: 2900 },
    { name: "Warangal", fraud: "KYC Fraud", cases: 1100 },
  ],
  Karnataka: [
    { name: "Bengaluru", fraud: "KYC Fraud Cascade", cases: 3100 },
    { name: "Mysuru", fraud: "OLX / Rental Scams", cases: 900 },
  ],
  Maharashtra: [
    { name: "Mumbai", fraud: "Customs Fraud / Digital Arrest", cases: 2000 },
    { name: "Pune", fraud: "Rental Scams", cases: 1200 },
  ],
  Delhi: [
    { name: "New Delhi", fraud: "CBI / Law Enforcement Impersonation", cases: 2100 },
  ],
  Rajasthan: [
    { name: "Jaipur", fraud: "Family Emergency Scams / FICN", cases: 700 },
    { name: "Udaipur", fraud: "Rental Scams", cases: 400 },
  ],
  "Tamil Nadu": [{ name: "Chennai", fraud: "Loan App Fraud", cases: 800 }],
  "West Bengal": [{ name: "Kolkata", fraud: "FICN / Job Scams", cases: 600 }],
};

function getAction(level: string): string {
  switch (level) {
    case "CRITICAL":
      return "Immediate Section 102 CrPC freeze request to Branch Manager. Coordinate with local Cyber Cell for raid.";
    case "HIGH":
      return "File Suspicious Transaction Report (STR) with FIU-IND. Monitor linked accounts for 72 hours.";
    case "ELEVATED":
      return "Issue advisory to local police station. Monitor for escalation patterns.";
    default:
      return "No action required. Standard retail profile.";
  }
}

export default function PredictiveHeatmap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [geoData, setGeoData] = useState<any>(null);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState(false);
  const [selectedState, setSelectedState] = useState<string | null>(null);

  useEffect(() => {
    fetch(GEO_URL)
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((data) => {
        setGeoData(data);
        setGeoLoading(false);
      })
      .catch(() => {
        setGeoError(true);
        setGeoLoading(false);
      });
  }, []);

  const getStateName = useCallback(
    (geo: any): string | null =>
      geo?.properties?.name ?? geo?.properties?.NAME_1 ?? null,
    []
  );

  const getTooltipHtml = useCallback((stateName: string): string => {
    const info = STATE_DATA[stateName];
    if (!info)
      return `<div class="text-sm text-slate-400">${stateName}: No data</div>`;
    const val = formatNum(info.value);
    const badge = getSeverityLabel(info.value);
    const badgeColor = getHeatBadge(info.value);
    return `<div class="text-left font-sans" style="min-width:190px">
      <div class="flex items-center justify-between mb-1.5">
        <div class="font-bold text-slate-800 text-sm">${stateName}</div>
        <span class="text-[9px] font-bold px-1.5 py-0.5 rounded-full ${badgeColor}">${badge}</span>
      </div>
      <div class="text-xs text-slate-600 mb-1">
        <span class="font-semibold">${val}</span> reported cases
      </div>
      <div class="text-[10px] text-slate-500 leading-tight border-t border-slate-100 pt-1.5">${info.fraud}</div>
      <div class="text-[9px] text-indigo-600 font-mono mt-1">${info.ica}</div>
    </div>`;
  }, []);

  const hotNodes = useMemo(
    () =>
      HOTSPOTS.map((h, i) => (
        <Marker key={h.name} coordinates={h.coords}>
          <motion.g
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 130,
              damping: 10,
              delay: 0.6 + i * 0.12,
            }}
          >
            <circle r={5} fill="#F43F5E" opacity={0.85} />
            <motion.circle
              r={5}
              fill="none"
              stroke="#F43F5E"
              strokeWidth={1.5}
              animate={{ r: [5, 14], opacity: [0.6, 0] }}
              transition={{
                repeat: Infinity,
                duration: 2.2,
                ease: "easeOut",
                delay: i * 0.3,
              }}
            />
            <motion.circle
              r={5}
              fill="none"
              stroke="#FDA4AF"
              strokeWidth={1}
              animate={{ r: [5, 22], opacity: [0.3, 0] }}
              transition={{
                repeat: Infinity,
                duration: 2.8,
                ease: "easeOut",
                delay: 0.4 + i * 0.3,
              }}
            />
            <text
              textAnchor="middle"
              y={-10}
              className="fill-indigo-600 text-[8px] font-bold pointer-events-none select-none"
              style={{
                paintOrder: "stroke",
                stroke: "white",
                strokeWidth: "3px",
                strokeLinecap: "round",
                strokeLinejoin: "round",
              }}
            >
              {h.city}
            </text>
          </motion.g>
        </Marker>
      )),
    []
  );

  const totalTracked = Object.keys(STATE_DATA).length;
  const totalCases = Object.values(STATE_DATA).reduce(
    (s, d) => s + d.value,
    0
  );

  const selInfo = selectedState ? STATE_DATA[selectedState] : null;
  const selSeverity = selInfo ? getSeverityLabel(selInfo.value) : null;
  const selHotspots = selectedState ? STATE_HOTSPOTS[selectedState] : null;

  return (
    <div className="relative w-full h-full flex flex-col" ref={mapRef}>
      {/* Header */}
      <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Crosshair className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              NCRB Predictive Heat Index
            </h3>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-300 inline-block animate-pulse" />
              Live &mdash; National Cybercrime Reporting Portal
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {selectedState && (
            <button
              onClick={() => setSelectedState(null)}
              className="text-[10px] px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
            >
              Deselect
            </button>
          )}
          <span className="text-[9px] text-slate-400 font-medium flex items-center gap-1">
            <Activity className="w-3 h-3" /> FY 2025-26
          </span>
        </div>
      </div>

      {/* Map + Side panel */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Map area */}
        <div className="flex-1 relative p-2 lg:p-3 min-h-[360px]">
          {geoLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                <p className="text-xs text-slate-400 font-medium">Loading India map data…</p>
              </div>
            </div>
          )}
          {geoError && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="flex flex-col items-center gap-2 text-center max-w-xs">
                <AlertTriangle className="w-8 h-8 text-slate-200" />
                <p className="text-xs text-slate-500 font-medium">Map data unavailable</p>
                <p className="text-[10px] text-slate-400">TopoJSON could not be fetched. Check your network connection.</p>
              </div>
            </div>
          )}
          {geoData && (
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 700,
                center: [78.96, 22.59],
              }}
              style={{ width: "100%", height: "100%", minHeight: 360 }}
            >
              <Geographies geography={geoData}>
                {({ geographies }) => (
                  <>
                    {geographies.map((geo, i) => {
                      const stateName = getStateName(geo);
                      const info = stateName ? STATE_DATA[stateName] : undefined;
                      const value = info?.value ?? 0;
                      const color = getHeatColor(value);
                      const hoverColor =
                        value > 5000
                          ? "#FB7185"
                          : value > 2000
                          ? "#C7D2FE"
                          : "#E2E8F0";
                      const strokeW = value > 5000 ? 1 : 0.7;

                      return (
                        <motion.g
                          key={geo.rsmKey}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.35,
                            delay: i * 0.014,
                            ease: [0.25, 0.46, 0.45, 0.94],
                          }}
                          whileHover={{ scale: 1.02 }}
                          style={{
                            transformOrigin: "center",
                            cursor: "pointer",
                          }}
                          onClick={() =>
                            setSelectedState(
                              selectedState === stateName ? null : stateName
                            )
                          }
                        >
                          <Geography
                            geography={geo}
                            data-tooltip-id="heat-tooltip"
                            data-tooltip-html={getTooltipHtml(stateName ?? "")}
                            style={{
                              default: {
                                fill: color,
                                stroke:
                                  selectedState === stateName
                                    ? "#6366F1"
                                    : "#FFFFFF",
                                strokeWidth:
                                  selectedState === stateName ? 2.5 : strokeW,
                                outline: "none",
                                transition: "fill 0.2s ease",
                              },
                              hover: {
                                fill: hoverColor,
                                stroke: "#FFFFFF",
                                strokeWidth: 2,
                                outline: "none",
                              },
                              pressed: {
                                fill: color,
                                stroke: "#FFFFFF",
                                strokeWidth: 1,
                                outline: "none",
                              },
                            }}
                          />
                        </motion.g>
                      );
                    })}
                  </>
                )}
              </Geographies>

              {/* Hotspot pulse nodes */}
              {hotNodes}
            </ComposableMap>
          )}
        </div>

        {/* Side panel */}
        <AnimatePresence>
          {selectedState && selInfo && (
            <motion.div
              key={selectedState}
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="border-l border-slate-100 overflow-hidden shrink-0 bg-white"
            >
              <div className="w-[280px] h-full overflow-y-auto p-4 space-y-3">
                {/* State header */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{selectedState}</p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {formatNum(selInfo.value)} cases
                    </p>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-2 py-1 rounded-full ${getHeatBadge(selInfo.value)}`}
                  >
                    {selSeverity}
                  </span>
                </div>

                {/* Fraud type */}
                <div className="rounded-xl bg-indigo-100 border border-indigo-200 p-3 space-y-1">
                  <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider">
                    Most Prevalent Fraud
                  </p>
                  <p className="text-[11px] text-slate-800 font-medium">{selInfo.fraud}</p>
                  <p className="text-[9px] font-mono text-indigo-600">{selInfo.ica}</p>
                </div>

                {/* Hotspots */}
                {selHotspots && selHotspots.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Radio className="w-3 h-3" /> Hotspot Cities
                    </p>
                    {selHotspots.map((h) => (
                      <div
                        key={h.name}
                        className="rounded-xl bg-white border border-slate-200 p-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-slate-700">{h.name}</p>
                          <span className="text-[9px] text-indigo-600 font-bold">
                            +{h.cases}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400">{h.fraud}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recommended action */}
                <div
                  className={`rounded-xl border p-3 space-y-1 ${
                    selSeverity === "CRITICAL"
                      ? "border-rose-200 bg-rose-50"
                      : selSeverity === "HIGH"
                      ? "border-indigo-200 bg-indigo-50"
                      : "border-emerald-200 bg-emerald-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert
                      className={`w-3.5 h-3.5 ${
                    selSeverity === "CRITICAL"
                      ? "text-rose-700"
                      : selSeverity === "HIGH"
                      ? "text-indigo-700"
                      : "text-emerald-700"
                      }`}
                    />
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                      Recommended Action
                    </p>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-relaxed">
                    {getAction(selSeverity ?? "LOW")}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tooltip */}
      <Tooltip
        id="heat-tooltip"
        className="!bg-white !text-slate-800 !shadow-lg !rounded-xl !border !border-slate-100 !px-4 !py-3 !text-sm !opacity-100 !z-50"
        noArrow
        place="top"
        positionStrategy="fixed"
      />

      {/* Bottom legend bar */}
      <div className="shrink-0 px-5 py-2.5 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          {[
            { label: "Safe (<800)", color: "bg-slate-100" },
            { label: "Low (800-2K)", color: "bg-slate-200" },
            { label: "Elevated (2K-5K)", color: "bg-indigo-200" },
            { label: "High (5K-10K)", color: "bg-rose-200" },
            { label: "Critical (>10K)", color: "bg-rose-500" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
              <span className="text-[8px] text-slate-500 font-medium whitespace-nowrap">
                {l.label}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[9px] text-slate-400">
          <span>
            <strong className="text-slate-600">{totalTracked}</strong> states
            tracked
          </span>
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-indigo-500" />
            <strong className="text-slate-600">
              {formatNum(totalCases)}
            </strong>{" "}
            total cases
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-indigo-500" />
            {HOTSPOTS.length} active pulse nodes
          </span>
        </div>
      </div>
    </div>
  );
}
