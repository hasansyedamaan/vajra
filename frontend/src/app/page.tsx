"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const p = setInterval(() => {
      setProgress((v) => Math.min(v + Math.random() * 15, 95));
    }, 300);
    const t = setTimeout(() => {
      clearInterval(p);
      setProgress(100);
      setReady(true);
    }, 2200);
    return () => {
      clearTimeout(t);
      clearInterval(p);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => router.push("/dashboard"), 400);
    return () => clearTimeout(t);
  }, [ready, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 overflow-hidden relative">
      {/* Background subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.3) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="flex flex-col items-center gap-6 z-10"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          className="relative"
        >
          <motion.div
            animate={{
              scale: [1, 1.04, 1],
              opacity: [0.85, 1, 0.85],
            }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <img
              src="/logo.png"
              alt="Project Vajra"
              className="w-28 h-28 sm:w-36 sm:h-36 object-contain drop-shadow-xl"
            />
          </motion.div>
          {/* Glow ring */}
          <motion.div
            className="absolute -inset-4 rounded-full bg-indigo-400/10 blur-2xl"
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
            Project Vajra
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-medium tracking-wider uppercase">
            Digital Public Safety Intelligence
          </p>
        </motion.div>

        {/* Loading bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="w-48 sm:w-56"
        >
          <div className="h-1 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-indigo-300 to-indigo-400"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
          <p className="text-[9px] text-slate-400 text-center mt-2 font-mono tracking-widest">
            {ready ? "INITIALIZING" : "LOADING"} &middot; {Math.round(progress)}%
          </p>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-[10px] text-slate-300 mt-4"
        >
          National Cyber Crime Helpline 1930
        </motion.p>
      </motion.div>
    </div>
  );
}
