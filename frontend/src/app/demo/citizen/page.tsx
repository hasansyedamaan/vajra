"use client";

import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import CallSimulator from "@/components/CallSimulator";
import AcousticThreatScanner from "@/components/AcousticThreatScanner";
import InterrogationCoPilot from "@/components/InterrogationCoPilot";
import LinkAPKSandbox from "@/components/LinkAPKSandbox";
import LivePaymentTracer from "@/components/LivePaymentTracer";

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.08 + i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

export default function CitizenDemo() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#F8F6F3]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <motion.h1
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="text-xl font-bold text-slate-800 tracking-tight"
            >
              Citizen Safety Suite
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.12 }}
              className="text-xs text-slate-500 mt-0.5"
            >
              Scam simulation &bull; voice analysis &bull; counter-interrogation &bull; link sandbox
            </motion.p>
          </motion.div>

          {/* Row 1: Call Simulator + Live Tracer + Acoustic Scanner + Co-Pilot */}
          <motion.div
            custom={0}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-5"
          >
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
            >
              <CallSimulator />
            </motion.div>
            <div className="space-y-4">
              <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                <LivePaymentTracer />
              </motion.div>
              <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                <AcousticThreatScanner />
              </motion.div>
              <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                <InterrogationCoPilot />
              </motion.div>
            </div>
          </motion.div>

          {/* Row 2: Zero-Trust Sandbox */}
          <motion.div
            custom={1}
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="max-w-2xl"
          >
            <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
              <LinkAPKSandbox />
            </motion.div>
          </motion.div>

          {/* Footer */}
          <motion.div
            custom={2}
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
              National Cyber Crime Helpline 1930 &middot; IT Act Section 66D &middot; CERT-In
            </motion.p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
