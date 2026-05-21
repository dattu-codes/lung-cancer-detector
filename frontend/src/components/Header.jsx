import React from "react";
import { Activity, ShieldAlert, Database, HelpCircle } from "lucide-react";

export default function Header({ activeTab, setActiveTab, demoMode }) {
  return (
    <header className="border-b border-radiology-border bg-radiology-darkest px-6 py-4 flex items-center justify-between shadow-lg">
      {/* Logo & Clinical Brand */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded border border-radiology-cyan/50 bg-radiology-dark shadow-neon-cyan animate-pulse">
          <Activity className="w-6 h-6 text-radiology-cyan" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wider text-white font-mono flex items-center gap-2">
            PULMASHIELD <span className="text-radiology-cyan glow-cyan">// PACS.v1</span>
          </h1>
          <p className="text-[10px] tracking-widest text-gray-500 uppercase font-mono">
            AI-POWERED LUNG IMAGING WORKSTATION
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab("workstation")}
          className={`px-4 py-2 rounded text-sm font-mono tracking-wide uppercase transition-all duration-200 ${
            activeTab === "workstation" || activeTab === "landing"
              ? "bg-radiology-cyan/10 text-radiology-cyan border border-radiology-cyan/30 shadow-neon-cyan"
              : "text-gray-400 hover:text-white border border-transparent"
          }`}
        >
          Workstation
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-2 rounded text-sm font-mono tracking-wide uppercase transition-all duration-200 ${
            activeTab === "history"
              ? "bg-radiology-cyan/10 text-radiology-cyan border border-radiology-cyan/30 shadow-neon-cyan"
              : "text-gray-400 hover:text-white border border-transparent"
          }`}
        >
          Session History
        </button>
        <button
          onClick={() => setActiveTab("about")}
          className={`px-4 py-2 rounded text-sm font-mono tracking-wide uppercase transition-all duration-200 ${
            activeTab === "about"
              ? "bg-radiology-cyan/10 text-radiology-cyan border border-radiology-cyan/30 shadow-neon-cyan"
              : "text-gray-400 hover:text-white border border-transparent"
          }`}
        >
          Neural Networks
        </button>
      </nav>

      {/* System Status Indicators */}
      <div className="flex items-center gap-4">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-mono tracking-wider ${
          demoMode 
            ? "bg-amber-500/10 text-amber-400 border-amber-500/30" 
            : "bg-radiology-emerald/10 text-radiology-emerald border-radiology-emerald/30 shadow-neon-emerald"
        }`}>
          <div className={`w-2 h-2 rounded-full ${demoMode ? "bg-amber-400 animate-ping" : "bg-radiology-emerald animate-ping"}`} />
          <span>MODE: {demoMode ? "ADVANCED DEMO" : "PRODUCTION (TF)"}</span>
        </div>
      </div>
    </header>
  );
}
