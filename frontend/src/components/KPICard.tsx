"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface KPICardProps {
  title: string;
  value: number;
  subtitle: string;
  prefix?: string;
  suffix?: string;
  accent?: string;
  index?: number;
  decimals?: number;
}

export default function KPICard({
  title,
  value,
  subtitle,
  prefix = "",
  suffix = "",
  accent = "bg-indigo-400",
  index = 0,
  decimals = 0,
}: KPICardProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }

    const duration = 1500;
    const start = performance.now();
    const from = 0;
    const to = value;

    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [value]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="relative bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm hover:shadow-lg hover:shadow-indigo-100/50 transition-all duration-300 cursor-default overflow-hidden group"
    >
      {/* Accent top bar */}
      <motion.div
        className={`absolute top-0 left-0 right-0 h-0.5 ${accent} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, delay: 0.15 + index * 0.1 }}
        style={{ transformOrigin: "left" }}
      />

      {/* Shimmer sweep on hover */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute inset-0 animate-shimmer-sweep bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      </div>

      <p className="text-xs font-semibold text-slate-500 mb-1 tracking-wide uppercase relative z-10">
        {title}
      </p>
      <motion.p
        className="text-2xl font-bold text-slate-800 tracking-tight relative z-10"
        key={formatted}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {prefix}
        {formatted}
        {suffix}
      </motion.p>
      <p className="text-xs text-slate-500 mt-1 relative z-10">{subtitle}</p>
    </motion.div>
  );
}
