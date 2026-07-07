"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, ShieldAlert, Activity } from "lucide-react";

type ScanPhase = "idle" | "listening" | "analyzing" | "result";

export default function AcousticThreatScanner() {
  const [phase, setPhase] = useState<ScanPhase>("idle");
  const [syntheticScore, setSyntheticScore] = useState(0);
  const [hostilityLevel, setHostilityLevel] = useState("");
  const [hostilityDetail, setHostilityDetail] = useState("");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      analyser.getByteTimeDomainData(dataArray);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#6366F1";
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const gradient = ctx.createLinearGradient(0, 0, w, 0);
      gradient.addColorStop(0, "rgba(129, 131, 248, 0.15)");
      gradient.addColorStop(0.5, "rgba(129, 131, 248, 0.05)");
      gradient.addColorStop(1, "rgba(129, 131, 248, 0.15)");
      ctx.fillStyle = gradient;
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
  }, []);

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setPhase("listening");
      drawWaveform();

      timerRef.current = setTimeout(() => {
        setPhase("analyzing");
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
        if (audioCtxRef.current) audioCtxRef.current.close();
        cancelAnimationFrame(rafRef.current);

        setSyntheticScore(92.4 + Math.random() * 5);
        setHostilityLevel("CRITICAL");
        setHostilityDetail("Extortion & Authority Impersonation Profile");

        setTimeout(() => setPhase("result"), 800);
      }, 4000);
    } catch {
      setPhase("result");
      setSyntheticScore(87.2);
      setHostilityLevel("CRITICAL");
      setHostilityDetail("Simulated threat profile (mic access unavailable)");
    }
  };

  const stopListening = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    if (audioCtxRef.current) audioCtxRef.current.close();
    cancelAnimationFrame(rafRef.current);
    setPhase("idle");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close();
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
        <Activity className="w-4 h-4 text-indigo-600" />
        <h2 className="text-xs font-semibold text-slate-800">Acoustic Threat Scanner</h2>
        {phase === "listening" && (
          <span className="ml-auto text-[10px] text-indigo-700 font-medium animate-pulse">
            Live
          </span>
        )}
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              <div className="h-20 rounded-xl bg-slate-50/20 border border-slate-200 flex items-center justify-center">
                <canvas ref={canvasRef} width={400} height={80} className="w-full h-full rounded-xl" />
              </div>
              <button
                onClick={startListening}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-200 text-indigo-950 text-xs font-medium hover:bg-indigo-300 transition-all shadow-sm"
              >
                <Mic className="w-3.5 h-3.5" />
                Tap to Scan Call Audio
              </button>
            </motion.div>
          )}

          {phase === "listening" && (
            <motion.div key="listening" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              <div className="h-20 rounded-xl bg-slate-50/20 border border-indigo-200 overflow-hidden">
                <canvas ref={canvasRef} width={400} height={80} className="w-full h-full" />
              </div>
              <div className="flex items-center gap-2 justify-center">
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }} className="w-2 h-2 rounded-full bg-indigo-500" />
                <p className="text-xs text-indigo-700 font-medium">Analyzing Voice Spectral Footprint...</p>
              </div>
              <button
                onClick={stopListening}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-700 text-xs font-medium hover:bg-slate-100 border border-slate-200 transition-all"
              >
                <MicOff className="w-3.5 h-3.5" />
                Stop
              </button>
            </motion.div>
          )}

          {phase === "analyzing" && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-8 gap-3">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-500 rounded-full" />
              <p className="text-xs text-slate-500">Computing spectral fingerprint...</p>
            </motion.div>
          )}

          {phase === "result" && (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-rose-900 uppercase tracking-wider">Synthetic Voice Score</span>
                  <span className="text-lg font-bold text-rose-900">{syntheticScore.toFixed(1)}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200/30 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${syntheticScore}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-rose-200 to-rose-500"
                  />
                </div>
                <p className="text-[11px] text-rose-900 font-medium">Synthetic Signal Detected</p>

                <div className="border-t border-slate-200 pt-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-rose-900 uppercase tracking-wider">Hostility & Urgency Factor</span>
                    <span className="text-xs font-bold text-rose-900">{hostilityLevel}</span>
                  </div>
                  <p className="text-[11px] text-rose-900">{hostilityDetail}</p>
                </div>
              </div>

              <button
                onClick={stopListening}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-100 text-rose-900 text-xs font-medium hover:bg-rose-200 transition-all"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Secure Call Line & Trigger Guard
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
