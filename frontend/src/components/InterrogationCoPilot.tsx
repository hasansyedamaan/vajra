"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, AlertTriangle, ChevronRight, ShieldCheck } from "lucide-react";

interface Stage {
  id: number;
  title: string;
  script: string;
  tip: string;
}

const STAGES: Stage[] = [
  {
    id: 1,
    title: "Identity Verification",
    script: "Before we proceed, state your official ID, designated Ministry warrant serial, and your local CBI station room number.",
    tip: "Genuine officers will provide a valid CBI/FIU warrant number without hesitation.",
  },
  {
    id: 2,
    title: "Jurisdiction Demurrer",
    script: "Under Section 41A of the CrPC, any summon requires a physically served notice. Under what statutory exception are you attempting a digital custody?",
    tip: "No legal provision allows digital arrest or video-call detention. This exposes the scam.",
  },
  {
    id: 3,
    title: "Documentation Demand",
    script: "Please share your official email ID with a government domain. I will await a signed PDF of the notice before proceeding further.",
    tip: "Scammers will refuse or provide a free email address like @gmail.com — a clear red flag.",
  },
  {
    id: 4,
    title: "Final Disengagement",
    script: "I am noting your refusal to provide statutory documentation. I will report this interaction to the National Cyber Crime Helpline at 1930 immediately.",
    tip: "This assertion often causes the scammer to disconnect. Report promptly.",
  },
];

type Reaction = "aggressive" | "hung_up" | "hesitated" | null;

const REACTION_FEEDBACK: Record<string, { title: string; description: string; alert: boolean }> = {
  aggressive: {
    title: "Psychological Pressure Verified",
    description: "The actor is operating outside standard legal SOPs. Disconnect now and report to 1930.",
    alert: true,
  },
  hung_up: {
    title: "Scammer Terminated Call",
    description: "Your counter-interrogation was effective. The actor recognized escalation and retreated.",
    alert: false,
  },
  hesitated: {
    title: "Disruption Successful",
    description: "The scammer could not produce a valid warrant serial. Continue pressing or end the interaction.",
    alert: false,
  },
};

export default function InterrogationCoPilot() {
  const [activeStage, setActiveStage] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [reaction, setReaction] = useState<Reaction>(null);
  const [started, setStarted] = useState(false);

  const handleComplete = () => {
    setCompleted((prev) => [...prev, STAGES[activeStage].id]);
    if (activeStage < STAGES.length - 1) {
      setActiveStage((prev) => prev + 1);
    }
    setReaction(null);
  };

  const handleReaction = (r: Reaction) => {
    setReaction(r);
  };

  if (!started) {
    return (
<div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          <h2 className="text-xs font-semibold text-slate-900">Vajra Interrogation Assist</h2>
        </div>
        <div className="p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-5 h-5 text-indigo-700" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            When a scam call is active, this co-pilot generates professional shield scripts to disarm the fraudster.
          </p>
          <button
            onClick={() => setStarted(true)}
            className="px-5 py-2.5 rounded-xl bg-indigo-100 text-indigo-900 text-xs font-medium hover:bg-indigo-200 transition-all"
          >
            Activate Counter-Interrogation
          </button>
        </div>
      </div>
    );
  }

  const currentStage = STAGES[activeStage];
  const feedback = reaction ? REACTION_FEEDBACK[reaction] : null;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
        <MessageSquare className="w-4 h-4 text-indigo-600" />
        <h2 className="text-xs font-semibold text-slate-900">Interrogation Assist</h2>
        <span className="ml-auto text-[10px] text-slate-500">
          Stage {activeStage + 1}/{STAGES.length}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Stage progress bar */}
        <div className="flex gap-1">
          {STAGES.map((s, i) => (
            <div
              key={s.id}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                completed.includes(s.id)
                  ? "bg-indigo-200"
                  : i === activeStage
                  ? "bg-indigo-500"
                  : "bg-slate-100"
              }`}
            />
          ))}
        </div>

        {/* Current stage header */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-900">
            {activeStage + 1}
          </div>
          <p className="text-sm font-semibold text-slate-800">{currentStage.title}</p>
        </div>

        {/* Script card */}
        <motion.div
          key={activeStage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4"
        >
          <p className="text-xs text-slate-900 leading-relaxed font-medium">
            &ldquo;{currentStage.script}&rdquo;
          </p>
          <p className="text-[10px] text-indigo-700 mt-2 italic">{currentStage.tip}</p>
        </motion.div>

        {/* Action: Done with this stage */}
        {!reaction && (
          <button
            onClick={handleComplete}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-100 text-indigo-900 text-xs font-medium hover:bg-indigo-200 transition-all"
          >
            {activeStage < STAGES.length - 1 ? (
              <>
                Complete & Next Script <ChevronRight className="w-3 h-3" />
              </>
            ) : (
              "Complete Interrogation"
            )}
          </button>
        )}

        {/* Reaction triggers */}
        <div className="space-y-2">
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            What did the scammer do?
          </p>
          <div className="flex flex-wrap gap-2">
            {(["aggressive", "hung_up", "hesitated"] as const).map((r) => (
              <button
                key={r}
                onClick={() => handleReaction(r)}
                disabled={reaction !== null}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-medium border transition-all disabled:opacity-40 ${
                  reaction === r
                    ? "bg-indigo-100 border-indigo-400 text-indigo-900"
                    : "bg-white border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-700"
                }`}
              >
                Scammer {r.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Reaction feedback */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`rounded-2xl border p-3 ${
                feedback.alert
                  ? "bg-rose-50 border-rose-200"
                  : "bg-indigo-50 border-indigo-200"
              }`}
            >
              <div className="flex items-start gap-2">
                {feedback.alert && <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                <div>
                  <p
                    className={`text-xs font-semibold ${
                      feedback.alert ? "text-rose-900" : "text-indigo-900"
                    }`}
                  >
                    {feedback.title}
                  </p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      feedback.alert ? "text-rose-700" : "text-indigo-700"
                    }`}
                  >
                    {feedback.description}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {activeStage === STAGES.length - 1 && completed.includes(currentStage.id) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-center space-y-2"
          >
            <ShieldCheck className="w-6 h-6 text-indigo-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-900">Interrogation Complete</p>
            <p className="text-[10px] text-indigo-700">
              Well done. Report the incident to 1930 with the collected details.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
