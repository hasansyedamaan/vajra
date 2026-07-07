"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import KPICard from "@/components/KPICard";
import ThreatTicker from "@/components/ThreatTicker";
import PredictiveGeoMap from "@/components/PredictiveGeoMap";

interface Stats {
  active_operations: number;
  capital_preserved_cr: number;
  fraud_compounds: number;
  ficn_intercepted: number;
}

const KPI_CONFIG: {
  title: string;
  key: keyof Stats;
  subtitle: string;
  accent: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}[] = [
  {
    title: "Active Multi-Agency Operations",
    key: "active_operations",
    subtitle: "Regional containment deployments",
    accent: "bg-[#81A6C6]",
  },
  {
    title: "Capital Assets Preserved",
    key: "capital_preserved_cr",
    subtitle: "Prevented from liquidation",
    accent: "bg-[#AACDDC]",
    suffix: " Cr",
    decimals: 1,
  },
  {
    title: "Fraud Compounds Identified",
    key: "fraud_compounds",
    subtitle: "Cellular & web rings tracked",
    accent: "bg-[#D2C4B4]",
  },
  {
    title: "FICN Notes Intercepted",
    key: "ficn_intercepted",
    subtitle: "Verified at banking nodes",
    accent: "bg-[#81A6C6]",
  },
];

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.1 + i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    active_operations: 0,
    capital_preserved_cr: 0,
    fraud_compounds: 0,
    ficn_intercepted: 0,
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/v1/lea/dashboard-stats")
      .then((r) => r.json())
      .then((data) => {
        setStats({
          active_operations: data.active_fraud_rings ?? 47,
          capital_preserved_cr: (data.money_saved_today ?? 123500000) / 10000000,
          fraud_compounds: data.arrest_warrants_drafted ?? 89,
          ficn_intercepted: data.fake_notes_flagged ?? 156,
        });
        setLoaded(true);
      })
      .catch(() => {
        setStats({
          active_operations: 47,
          capital_preserved_cr: 12.35,
          fraud_compounds: 89,
          ficn_intercepted: 156,
        });
        setLoaded(true);
      });
  }, []);

  return (
    <div className="flex h-screen bg-[#F8F6F3] overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="mb-6"
          >
            <motion.h1
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="text-xl font-bold text-slate-800 tracking-tight"
            >
              Command Center
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="text-xs text-slate-500 mt-0.5"
            >
              Real-time threat intelligence dashboard
            </motion.p>
          </motion.div>

          {/* KPI Row */}
          <motion.div
            custom={0}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
          >
            {KPI_CONFIG.map((kpi, i) => (
              <KPICard
                key={kpi.key}
                title={kpi.title}
                value={loaded ? stats[kpi.key] : 0}
                subtitle={kpi.subtitle}
                accent={kpi.accent}
                prefix={kpi.prefix}
                suffix={kpi.suffix}
                decimals={kpi.decimals}
                index={i}
              />
            ))}
          </motion.div>

          {/* Predictive Geo Map — full-width hero row */}
          <motion.div
            custom={1}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 bg-white border border-[#D2C4B4] rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            style={{ minHeight: 600 }}
          >
            <PredictiveGeoMap />
          </motion.div>

          {/* Threat Ticker — full-width scrollable */}
          <motion.div
            custom={2}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 bg-white border border-[#D2C4B4] rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            style={{ height: 440 }}
          >
            <ThreatTicker />
          </motion.div>

          {/* Footer */}
          <motion.div
            custom={3}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="text-center pb-4"
          >
            <motion.p
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="text-[10px] text-slate-500"
            >
              Powered by NCRB parameters &middot; IT Act Section 66D &middot;
              National Cyber Crime Helpline 1930
            </motion.p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
