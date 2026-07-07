"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DataPoint {
  month: string;
  "Uttar Pradesh": number;
  Telangana: number;
  Maharashtra: number;
  Delhi: number;
  Karnataka: number;
  Rajasthan: number;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const STATE_COLORS: Record<string, string> = {
  "Uttar Pradesh": "#FDA4AF",
  Telangana: "#FDBA74",
  Maharashtra: "#C4B5FD",
  Delhi: "#81E6D9",
  Karnataka: "#93C5FD",
  Rajasthan: "#FCD34D",
};

function generateData(): DataPoint[] {
  const stateKeys: (keyof DataPoint)[] = [
    "Uttar Pradesh",
    "Telangana",
    "Maharashtra",
    "Delhi",
    "Karnataka",
    "Rajasthan",
  ];
  const base: Record<keyof DataPoint, number> = {
    month: 0,
    "Uttar Pradesh": 42,
    Telangana: 38,
    Maharashtra: 35,
    Delhi: 31,
    Karnataka: 28,
    Rajasthan: 24,
  };

  return MONTHS.map((month, i) => {
    const point: DataPoint = {
      month,
      "Uttar Pradesh": 0,
      Telangana: 0,
      Maharashtra: 0,
      Delhi: 0,
      Karnataka: 0,
      Rajasthan: 0,
    };
    for (const state of stateKeys) {
      const trend = Math.sin(i / 2) * 6 + Math.cos(i / 3) * 4;
      const noise = (Math.random() - 0.5) * 8;
      const val = Math.max(0, Math.round(base[state] + trend + noise));
      (point as any)[state] = val;
    }
    return point;
  });
}

const STATES = [
  "Uttar Pradesh",
  "Telangana",
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Rajasthan",
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-lg text-xs">
      <p className="font-semibold text-slate-800 mb-1.5">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2 mb-0.5">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-slate-500">{entry.name}:</span>
          <span className="font-medium text-slate-800">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function RegionalRiskChart() {
  const data = useMemo(() => generateData(), []);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Regional Risk Intelligence
          </h2>
          <span className="text-[10px] font-medium text-slate-500 bg-gray-100 px-2 py-0.5 rounded-full">
            NCRB parameters
          </span>
        </div>
        <p className="text-[10px] text-slate-500 mt-0.5">
          Projected threat velocity across high-density states
        </p>
      </div>

      {/* Chart */}
      <div className="flex-1 p-4 pt-2">
        <div className="w-full h-full" style={{ minHeight: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                {Object.entries(STATE_COLORS).map(([state, color]) => (
                  <linearGradient
                    key={state}
                    id={`gradient-${state.replace(/\s/g, "")}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E4E4E7"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: "#A1A1AA" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#A1A1AA" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              {STATES.map((state) => (
                <Area
                  key={state}
                  type="monotone"
                  dataKey={state}
                  stroke={STATE_COLORS[state]}
                  strokeWidth={1.5}
                  fill={`url(#gradient-${state.replace(/\s/g, "")})`}
                  dot={false}
                  activeDot={{ r: 3, strokeWidth: 0 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 pb-3 shrink-0">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {STATES.map((state) => (
            <div key={state} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: STATE_COLORS[state] }}
              />
              <span className="text-[10px] text-slate-500">{state}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
