"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type StepId =
  | "hook"
  | "escalation"
  | "financial_demand"
  | "safe_end"
  | "vulnerable_end";

type SimPhase = "idle" | "calling" | "simulating" | "completed";

interface Option {
  id: string;
  text: string;
  nextStep: StepId;
  isSafe: boolean;
}

interface SimStep {
  id: StepId;
  title: string;
  scammerLine: string;
  options: Option[];
  analysis: string;
}

interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  callerName: string;
  accentClass: string;
  steps: Record<StepId, SimStep>;
}

// ---------------------------------------------------------------------------
// 5 Scenarios
// ---------------------------------------------------------------------------

function endStep(
  id: "safe_end" | "vulnerable_end",
  safe: boolean,
): SimStep {
  return {
    id,
    title: safe ? "Scenario Neutralized" : "Fraud in Progress",
    scammerLine: "",
    options: [],
    analysis: safe
      ? "Excellent choice! By disconnecting and reporting, you broke the psychological hostage loop. Always remember: no legitimate authority demands money or personal information over the phone."
      : "This scam uses fear and urgency to bypass rational thinking. If you have shared details, immediately dial 1930 and contact your bank to freeze accounts. Do not be ashamed \u2014 report it right away at cybercrime.gov.in.",
  };
}

const SCENARIOS: Scenario[] = [
  {
    id: "customs",
    title: "Digital Arrest \u2014 Customs",
    description:
      "Caller impersonates Customs officials claiming a package with illegal items was intercepted under your Aadhaar.",
    icon: "\u2708\uFE0F",
    callerName: "Customs Dept \u2022 Mumbai Airport",
    accentClass: "bg-rose-50 border-rose-200",
    steps: {
      hook: {
        id: "hook",
        title: "The Hook",
        scammerLine:
          "This is the Customs Department at Mumbai Airport. A package containing illegal narcotics and five fake passports has been intercepted under your Aadhaar number. A non-bailable warrant has been issued against you under the NDPS Act.",
        options: [
          {
            id: "hook_a",
            text: "I don\u2019t know anything about this package!",
            nextStep: "escalation",
            isSafe: false,
          },
          {
            id: "hook_b",
            text: "Hang up immediately.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Government agencies never notify you of legal action by phone. Customs seizures are communicated via written notice, never a call.",
      },
      escalation: {
        id: "escalation",
        title: "Escalation",
        scammerLine:
          "Do not use that tone with me! Your case is being transferred to the CBI Senior Superintendent. You are now under virtual arrest. Switch on your camera and do not speak to anyone or you will face 7 years imprisonment.",
        options: [
          {
            id: "esc_a",
            text: "Please help me clear my name, what do I do?",
            nextStep: "financial_demand",
            isSafe: false,
          },
          {
            id: "esc_b",
            text: "Demand a physical warrant and disconnect.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: \u2018Virtual arrest\u2019 has no legal standing in India. The police cannot arrest you over a video call or demand secrecy under threat of imprisonment.",
      },
      financial_demand: {
        id: "financial_demand",
        title: "Financial Demand",
        scammerLine:
          "To prove your innocence you must liquidate your fixed deposits and transfer Rs 5,00,000 to our secure RBI verification account. If you tell anyone you will be arrested immediately. Do it right now.",
        options: [
          {
            id: "fin_a",
            text: "Okay, I will share my bank details...",
            nextStep: "vulnerable_end",
            isSafe: false,
          },
          {
            id: "fin_b",
            text: "Refuse, open Vajra, and report to 1930.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: RBI never asks individuals to transfer money to a \u2018secure verification account.\u2019 This is the hallmark of a digital arrest scam.",
      },
      safe_end: endStep("safe_end", true),
      vulnerable_end: endStep("vulnerable_end", false),
    },
  },
  {
    id: "cbi",
    title: "Digital Arrest \u2014 CBI",
    description:
      "Caller posing as a CBI officer claims your Aadhaar was used in a high-profile money laundering case.",
    icon: "\uD83D\uDC6E",
    callerName: "CBI Cyber Crime \u2022 Delhi HQ",
    accentClass: "bg-slate-100 border-slate-200",
    steps: {
      hook: {
        id: "hook",
        title: "The Hook",
        scammerLine:
          "I am Deputy Superintendent Sharma from CBI Cyber Crime, Delhi. Your Aadhaar number has been used to open shell companies involved in a Rs 2 crore money laundering operation. An arrest warrant has been issued by the Supreme Court.",
        options: [
          {
            id: "hook_a",
            text: "But I haven\u2019t done anything wrong!",
            nextStep: "escalation",
            isSafe: false,
          },
          {
            id: "hook_b",
            text: "This sounds fake. I am hanging up and calling 1930.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: CBI does not call individuals to inform them of arrest warrants. Legal notices are served in person or via registered post, never by phone.",
      },
      escalation: {
        id: "escalation",
        title: "Escalation",
        scammerLine:
          "How dare you question me! I am transferring you to the National Cyber Crime Chief. You are under real-time surveillance. Do not disconnect or you will be arrested within the hour. Switch on video now.",
        options: [
          {
            id: "esc_a",
            text: "I am scared. Please tell me what to do.",
            nextStep: "financial_demand",
            isSafe: false,
          },
          {
            id: "esc_b",
            text: "You cannot arrest me over a call. I am reporting you.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Law enforcement cannot place you under \u2018surveillance\u2019 via a phone call. Threats of immediate arrest are designed to trigger panic and compliance.",
      },
      financial_demand: {
        id: "financial_demand",
        title: "Financial Demand",
        scammerLine:
          "To clear your name you must pay a Rs 3,50,000 digital surety bond. This will be refunded after verification. If you tell your family you will compromise the investigation and face arrest. Pay now through the link I am sending.",
        options: [
          {
            id: "fin_a",
            text: "Send me the link, I will pay.",
            nextStep: "vulnerable_end",
            isSafe: false,
          },
          {
            id: "fin_b",
            text: "No legitimate investigation asks for money. I am disconnecting and calling 1930.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: There is no such thing as a \u2018digital surety bond\u2019 in Indian law. Courts issue bail bonds through legal proceedings, never over the phone.",
      },
      safe_end: endStep("safe_end", true),
      vulnerable_end: endStep("vulnerable_end", false),
    },
  },
  {
    id: "kyc",
    title: "Bank KYC Scam",
    description:
      "Caller impersonates bank staff warning that your account will be frozen unless KYC is updated immediately.",
    icon: "\uD83C\uDFE6",
    callerName: "SBI Customer Support \u2022 Mumbai",
    accentClass: "bg-emerald-50 border-emerald-200",
    steps: {
      hook: {
        id: "hook",
        title: "The Hook",
        scammerLine:
          "This is the State Bank of India customer support line. Your account number ending in 4829 will be permanently frozen in 2 hours because your KYC documents are not updated. To avoid blockage you must complete e-KYC right now.",
        options: [
          {
            id: "hook_a",
            text: "Oh no, please help me update my KYC.",
            nextStep: "escalation",
            isSafe: false,
          },
          {
            id: "hook_b",
            text: "I will visit my branch in person. Do not share any link.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Banks never call to demand immediate KYC updates or threaten account freezing. Always visit your branch or use the official banking app.",
      },
      escalation: {
        id: "escalation",
        title: "Escalation",
        scammerLine:
          "Sir, if you do not update now your account will be frozen and all your funds will be seized by the Income Tax department for non-compliance. Let me send you an OTP to verify your identity. Please read it back to me.",
        options: [
          {
            id: "esc_a",
            text: "Okay, I received the OTP. It is 492831.",
            nextStep: "financial_demand",
            isSafe: false,
          },
          {
            id: "esc_b",
            text: "Never share OTP with anyone. Hang up and block the number.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: A genuine banker will NEVER ask for your OTP, CVV, or PIN. Sharing an OTP gives the fraudster full access to your account.",
      },
      financial_demand: {
        id: "financial_demand",
        title: "Financial Demand",
        scammerLine:
          "Thank you for the OTP. For final verification you need to transfer Rs 49,999 to our secure validation account. This is a temporary hold and will be credited back within 5 minutes after KYC is approved.",
        options: [
          {
            id: "fin_a",
            text: "Okay, transferring the money right now.",
            nextStep: "vulnerable_end",
            isSafe: false,
          },
          {
            id: "fin_b",
            text: "No bank asks for money to update KYC. I am calling the real SBI helpline.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: KYC updates are completely free. No bank requires a \u2018temporary hold\u2019 or \u2018validation payment.\u2019 This is an advance-fee fraud variant.",
      },
      safe_end: endStep("safe_end", true),
      vulnerable_end: endStep("vulnerable_end", false),
    },
  },
  {
    id: "lottery",
    title: "Lottery Prize Scam",
    description:
      "You are told you won a massive lottery prize but must pay fees upfront to release the winnings.",
    icon: "\uD83C\uDFB0",
    callerName: "KBC Mega Draw \u2022 Sony TV",
    accentClass: "bg-rose-50 border-rose-200",
    steps: {
      hook: {
        id: "hook",
        title: "The Hook",
        scammerLine:
          "Congratulations! This is KBC Mega Lottery calling from Sony Entertainment. Your mobile number has been randomly selected and you have won Rs 35,00,000 in our bumper draw! You will also receive a brand new Honda City car.",
        options: [
          {
            id: "hook_a",
            text: "Really? I can\u2019t believe it! What do I need to do?",
            nextStep: "escalation",
            isSafe: false,
          },
          {
            id: "hook_b",
            text: "I never entered any lottery. This is a scam. Disconnect.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Legitimate lotteries never call winners out of the blue. You cannot win a contest you never entered. KBC notifications come through registered mail, not phone calls.",
      },
      escalation: {
        id: "escalation",
        title: "Escalation",
        scammerLine:
          "To release your prize you need to pay a small processing fee of Rs 18,000 for GST, documentation, and insurance. Once paid, your Rs 35 lakh prize will be credited within 2 hours. This is a government-mandated charge.",
        options: [
          {
            id: "esc_a",
            text: "That sounds reasonable. I will pay the fee.",
            nextStep: "financial_demand",
            isSafe: false,
          },
          {
            id: "esc_b",
            text: "Prize money is never taxed before payout. This is a known scam pattern.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Taxes and fees are deducted at source by the contest organiser, never collected from winners upfront. Any request for advance payment to claim a prize is 100% a scam.",
      },
      financial_demand: {
        id: "financial_demand",
        title: "Financial Demand",
        scammerLine:
          "Sir, there has been a complication. Your prize amount falls under the high-value bracket and requires a refundable security deposit of Rs 1,20,000. This will be returned along with your winnings. Please pay immediately to avoid forfeiture.",
        options: [
          {
            id: "fin_a",
            text: "I will arrange the money and send it.",
            nextStep: "vulnerable_end",
            isSafe: false,
          },
          {
            id: "fin_b",
            text: "This is an advance-fee scam. I am reporting to cybercrime.gov.in.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Demanding escalating \u2018fees\u2019 to release a nonexistent prize is the classic advance-fee fraud pattern. Once you pay, the caller disappears and you lose everything.",
      },
      safe_end: endStep("safe_end", true),
      vulnerable_end: endStep("vulnerable_end", false),
    },
  },
  {
    id: "emergency",
    title: "Family Emergency Scam",
    description:
      "Caller pretends to be a distressed family member or an officer claiming a relative is in custody.",
    icon: "\uD83D\uDCDE",
    callerName: "Unknown Number \u2022 Emergency",
    accentClass: "bg-rose-50 border-rose-200",
    steps: {
      hook: {
        id: "hook",
        title: "The Hook",
        scammerLine:
          "Hello Papa, it is me, your son. I am in big trouble. I was arrested at the airport with drugs in my bag. The officer says I will go to jail unless we pay immediately. Please do not tell anyone in the family. I am so scared.",
        options: [
          {
            id: "hook_a",
            text: "My god! Of course I will help. How much do they want?",
            nextStep: "escalation",
            isSafe: false,
          },
          {
            id: "hook_b",
            text: "Call your relative directly to verify. Do not trust the caller ID.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Scammers spoof caller IDs and use emotional distress to bypass critical thinking. Always hang up and call your relative on their known number to verify.",
      },
      escalation: {
        id: "escalation",
        title: "Escalation",
        scammerLine:
          "I am Inspector Khan from Delhi Police. Your son has been caught with 500 grams of cocaine. We can settle this matter right now for Rs 2,00,000 or he will be produced in court tomorrow and get 10 years. Do you want to save your son?",
        options: [
          {
            id: "esc_a",
            text: "Yes, please do not arrest him. I will pay whatever you ask.",
            nextStep: "financial_demand",
            isSafe: false,
          },
          {
            id: "esc_b",
            text: "Police do not take money to drop charges. I am calling 100 to verify.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: Indian police cannot and do not accept money to \u2018settle\u2019 criminal cases. Demands for payment to avoid arrest are textbook extortion.",
      },
      financial_demand: {
        id: "financial_demand",
        title: "Financial Demand",
        scammerLine:
          "Send Rs 2,00,000 through this UPI ID immediately. The inspector says if the money is not received in 30 minutes your son will be sent to Tihar Jail and you will never see him. Do not call anyone or the deal is off.",
        options: [
          {
            id: "fin_a",
            text: "I am sending the money right now on UPI.",
            nextStep: "vulnerable_end",
            isSafe: false,
          },
          {
            id: "fin_b",
            text: "This is a classic family emergency scam. Disconnect and file a report at cybercrime.gov.in.",
            nextStep: "safe_end",
            isSafe: true,
          },
        ],
        analysis:
          "Red Flag Identified: The ticking clock (\u201830 minutes\u2019) is a pressure tactic to prevent you from verifying the story. Real legal processes never demand instant UPI payments.",
      },
      safe_end: endStep("safe_end", true),
      vulnerable_end: endStep("vulnerable_end", false),
    },
  },
];

// ---------------------------------------------------------------------------
// Audio utility
// ---------------------------------------------------------------------------

function speechAvailable(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "speechSynthesis" in window &&
    typeof window.speechSynthesis === "object" &&
    window.speechSynthesis !== null
  );
}

function speakText(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
): AbortController {
  const ctrl = new AbortController();
  if (!text || !speechAvailable()) {
    onStart?.();
    onEnd?.();
    return ctrl;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 0.9;
  utterance.volume = 1;
  utterance.lang = "en-IN";
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.includes("Google UK") ||
        v.name.includes("Microsoft David") ||
        v.name.includes("Male")),
  );
  if (preferred) utterance.voice = preferred;
  utterance.onstart = () => {
    if (!ctrl.signal.aborted) onStart?.();
  };
  utterance.onend = () => {
    if (!ctrl.signal.aborted) onEnd?.();
  };
  utterance.onerror = () => {
    if (!ctrl.signal.aborted) onEnd?.();
  };
  const refs: SpeechSynthesisUtterance[] =
    (window as any).__vajra_utterances ?? [];
  refs.push(utterance);
  (window as any).__vajra_utterances = refs;
  window.speechSynthesis.speak(utterance);
  return ctrl;
}

function stopSpeech() {
  if (speechAvailable()) {
    window.speechSynthesis.cancel();
    (window as any).__vajra_utterances = [];
  }
}

// ---------------------------------------------------------------------------
// Waveform
// ---------------------------------------------------------------------------

function Waveform({ active, color }: { active: boolean; color: string }) {
  return (
    <div className="flex items-center justify-center gap-[3px] h-14">
      {Array.from({ length: 21 }).map((_, i) => (
        <div
          key={i}
          className={`w-[3px] rounded-full transition-all duration-300 ${
            active ? color : "bg-slate-300"
          }`}
          style={{
            height: active
              ? `${Math.max(8, 12 + Math.sin(i * 1.2) * 20)}px`
              : "12px",
            animationDelay: `${i * 80}ms`,
            animationDuration: "1.2s",
            animationName: active ? "pulse" : "none",
            animationIterationCount: "infinite",
          }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function CallSimulator() {
  const [phase, setPhase] = useState<SimPhase>("idle");
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [currentStepId, setCurrentStepId] = useState<StepId>("hook");
  const [speaking, setSpeaking] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [completedSafe, setCompletedSafe] = useState(false);

  const speechRef = useRef<AbortController | null>(null);
  const speechSupported = useRef(false);

  const scenario = SCENARIOS[scenarioIdx];
  const currentStep = scenario.steps[currentStepId];

  useEffect(() => {
    speechSupported.current = speechAvailable();
    if (speechAvailable()) {
      const onVoices = () => {};
      if (!window.speechSynthesis.getVoices().length) {
        window.speechSynthesis.onvoiceschanged = onVoices;
      }
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const selectScenario = useCallback((idx: number) => {
    setScenarioIdx(idx);
    setCurrentStepId("hook");
  }, []);

  const startSimulation = useCallback(() => {
    setPhase("calling");
    setTimeout(() => {
      setPhase("simulating");
      setCurrentStepId("hook");
      setShowAnalysis(false);
    }, 2200);
  }, []);

  const speakStepLine = useCallback((step: SimStep) => {
    if (!step.scammerLine) return;
    stopSpeech();
    speechRef.current?.abort();
    const ctrl = speakText(
      step.scammerLine,
      () => setSpeaking(true),
      () => setSpeaking(false),
    );
    speechRef.current = ctrl;
  }, []);

  useEffect(() => {
    if (phase === "simulating" && currentStep.scammerLine) {
      speakStepLine(currentStep);
    }
  }, [currentStepId, phase, currentStep.scammerLine, speakStepLine]);

  const chooseOption = useCallback((option: Option) => {
    stopSpeech();
    speechRef.current?.abort();
    setSpeaking(false);
    if (option.nextStep === "safe_end") {
      setCompletedSafe(true);
    } else if (option.nextStep === "vulnerable_end") {
      setCompletedSafe(false);
    }
    setCurrentStepId(option.nextStep);
    if (
      option.nextStep === "safe_end" ||
      option.nextStep === "vulnerable_end"
    ) {
      setPhase("completed");
      setShowAnalysis(true);
    } else {
      setShowAnalysis(true);
      setTimeout(() => setShowAnalysis(false), 8000);
    }
  }, []);

  const resetSimulation = useCallback(() => {
    stopSpeech();
    speechRef.current?.abort();
    setSpeaking(false);
    setPhase("idle");
    setCurrentStepId("hook");
    setShowAnalysis(false);
    setCompletedSafe(false);
  }, []);

  const skipSpeech = useCallback(() => {
    stopSpeech();
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      speechRef.current?.abort();
    };
  }, []);

  // --- Render: Incoming Call ---

  const renderIncomingCall = () => (
    <div className="flex flex-col items-center justify-center flex-1 space-y-6">
      <div className="relative">
        <div className="w-28 h-28 rounded-full bg-indigo-100 flex items-center justify-center">
          <svg
            className="w-14 h-14 text-indigo-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
            />
          </svg>
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 rounded-full animate-ping" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-xl font-medium text-slate-800">Incoming Call</p>
        <p className="text-sm text-slate-500">{scenario.callerName}</p>
      </div>
      <Waveform active color="bg-indigo-500" />
      <p className="text-xs text-slate-500 animate-pulse">Connecting...</p>
    </div>
  );

  // --- Render: Scenario Picker ---

  const renderScenarioPicker = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
      {SCENARIOS.map((s, i) => {
        const selected = i === scenarioIdx;
        return (
          <button
            key={s.id}
            onClick={() => selectScenario(i)}
            className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
              selected
                ? "border-indigo-400 bg-indigo-50 shadow-sm"
                : "border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm"
            }`}
          >
            {selected && (
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-indigo-200 text-indigo-950 text-[10px] font-semibold">
                Selected
              </div>
            )}
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">{s.icon}</span>
              <p className="text-sm font-semibold text-slate-800">{s.title}</p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {s.description}
            </p>
          </button>
        );
      })}
    </div>
  );

  // --- Render: Idle ---

  const renderIdle = () => (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 space-y-7">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-slate-800">
          Vajra Scam Simulator
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
          Experience realistic fraud scenarios in a safe environment. Choose a
          scenario below and learn to identify red flags before real scammers
          target you.
        </p>
      </div>

      {!speechSupported.current && (
        <div className="px-5 py-2.5 bg-slate-100 text-slate-800 rounded-xl text-xs border border-slate-200 max-w-md text-center">
          Text-to-speech not available in your browser. Scammer dialogue will
          appear as text.
        </div>
      )}

      {renderScenarioPicker()}

      <button
        onClick={startSimulation}
        className="px-10 py-3 bg-indigo-200 text-indigo-950 rounded-xl font-semibold hover:bg-indigo-300 transition-colors shadow-sm active:scale-[0.98] text-base shadow-sm"
      >
        Start Simulation
      </button>
    </div>
  );

  // --- Render: Simulation ---

  const renderSimulation = () => (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
      {/* Left: Main dialogue */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Waveform bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <Waveform
              active={speaking}
              color={speaking ? "bg-indigo-500" : "bg-slate-300"}
            />
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {currentStep.title}
              </p>
              {speaking && (
                <p className="text-[11px] text-slate-500/60">
                  Scammer speaking...
                </p>
              )}
            </div>
          </div>
          {speaking && (
            <button
              onClick={skipSpeech}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
            >
              Skip
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {currentStep.scammerLine && (
            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-[11px] font-medium mb-2 border border-slate-200">
                Scammer
              </div>
              <p className="text-sm text-slate-800 leading-relaxed max-w-2xl">
                &ldquo;{currentStep.scammerLine}&rdquo;
              </p>
            </div>
          )}

          {showAnalysis && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
                <div>
                  <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider mb-1">
                    Vajra Threat Analysis
                  </p>
                  <p className="text-sm text-slate-900">{currentStep.analysis}</p>
                </div>
              </div>
            </div>
          )}

          {currentStep.options.length > 0 && (
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                How do you respond?
              </p>
              {currentStep.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => chooseOption(opt)}
                  className="w-full text-left px-4 py-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 transition-all active:scale-[0.99]"
                >
                  <span
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold mr-3 ${
                      opt.id.endsWith("_a")
                        ? "bg-indigo-100 text-indigo-900"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {opt.id.endsWith("_a") ? "A" : "B"}
                  </span>
                  {opt.text}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Scenario info (lg+) */}
      <div className="hidden lg:flex lg:w-72 xl:w-80 flex-col border-l border-slate-200 p-5 bg-slate-50">
        <div className="flex items-center gap-3 mb-5">
          <span className="text-2xl">{scenario.icon}</span>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {scenario.title}
            </p>
            <p className="text-xs text-slate-500">{scenario.callerName}</p>
          </div>
        </div>
        <div className="flex-1 space-y-3">
          <div className="p-3 rounded-xl bg-white border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Current Phase
            </p>
            <p className="text-sm text-slate-800 font-medium">
              {currentStep.title}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Scenario Type
            </p>
            <p className="text-sm text-slate-800">
              {scenario.id === "customs" && "Digital Arrest (Customs)"}
              {scenario.id === "cbi" && "Digital Arrest (CBI)"}
              {scenario.id === "kyc" && "Bank KYC Fraud"}
              {scenario.id === "lottery" && "Lottery / Prize Scam"}
              {scenario.id === "emergency" && "Family Emergency Scam"}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200">
            <p className="text-[10px] font-semibold text-indigo-700 uppercase tracking-wider mb-2">
              How to protect yourself
            </p>
            <ul className="text-xs text-slate-800 space-y-1.5">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">\u2713</span>
                Always verify caller identity independently
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">\u2713</span>
                Never share OTP, PIN, or bank details
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">\u2713</span>
                No authority demands money over phone
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5">\u2713</span>
                Report scams at 1930 or cybercrime.gov.in
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  // --- Render: Completed ---

  const renderCompleted = () => {
    const isSafe = completedSafe;
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 space-y-6">
        <div
          className={`w-24 h-24 rounded-full flex items-center justify-center ${
            isSafe ? "bg-emerald-50" : "bg-indigo-50"
          }`}
        >
          {isSafe ? (
            <svg
              className="w-12 h-12 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ) : (
            <svg
              className="w-12 h-12 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
          )}
        </div>

        <div className="text-center space-y-2 max-w-md">
          <h2
            className={`text-2xl font-bold ${
              isSafe ? "text-emerald-600" : "text-indigo-600"
            }`}
          >
            {isSafe ? "Scenario Neutralized!" : "Fraud Attempt Detected"}
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            {currentStep.analysis}
          </p>
        </div>

        <div className="w-full max-w-md">
          <div
            className={`p-5 rounded-2xl ${
              isSafe
                ? "bg-emerald-50 border border-emerald-200"
                : "bg-indigo-50 border border-indigo-200"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider mb-1.5 text-inherit">
              {isSafe ? "\u2713 What You Did Right" : "\u26A0 Immediate Steps"}
            </p>
            <p className="text-sm text-slate-800 leading-relaxed">
              {isSafe
                ? "You recognised the scam pattern, disengaged from the caller, and broke the psychological manipulation loop. Always report such calls to 1930."
                : "Call 1930 immediately. Contact your bank to freeze any shared accounts. File a report at cybercrime.gov.in. You are not alone \u2014 millions face this."}
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={resetSimulation}
            className="px-8 py-3 bg-rose-100 text-rose-900 rounded-xl font-semibold hover:bg-rose-200 transition-colors shadow-sm active:scale-[0.98] shadow-sm"
          >
            Try Again
          </button>
          <button
            onClick={() => {
              stopSpeech();
              setPhase("idle");
              setCurrentStepId("hook");
              setShowAnalysis(false);
              setCompletedSafe(false);
            }}
            className="px-8 py-3 bg-white text-slate-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors border border-slate-200 active:scale-[0.98]"
          >
            New Scenario
          </button>
        </div>
      </div>
    );
  };

  // -----------------------------------------------------------------------
  // Main render
  // -----------------------------------------------------------------------

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 shrink-0 bg-white border-b border-slate-200">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Vajra"
            className="w-9 h-9 rounded-xl shadow-sm object-cover"
          />
          <div>
            <p className="text-sm font-semibold text-slate-800">Vajra Shield</p>
            <p className="text-[10px] text-slate-500">
              {phase === "idle" ? "Scam Simulation" : scenario.title}
            </p>
          </div>
        </div>
        {phase !== "idle" && (
          <button
            onClick={resetSimulation}
            className="text-xs px-4 py-2 rounded-lg bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            Exit
          </button>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {phase === "idle" && renderIdle()}
        {phase === "calling" && renderIncomingCall()}
        {phase === "simulating" && renderSimulation()}
        {phase === "completed" && renderCompleted()}
      </div>

      {/* Speech warning */}
      {!speechSupported.current && phase !== "idle" && (
        <div className="shrink-0 px-5 py-2 bg-slate-100 text-slate-800 text-xs text-center border-t border-slate-200">
          Text-to-speech unavailable. Scammer dialogue shown as text.
        </div>
      )}
    </div>
  );
}
