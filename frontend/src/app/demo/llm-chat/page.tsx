"use client";

import Sidebar from "@/components/Sidebar";
import CitizenShieldChat from "@/components/CitizenShieldChat";

export default function LLMChatPage() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full h-full max-w-4xl">
          <CitizenShieldChat />
        </div>
      </main>
    </div>
  );
}
