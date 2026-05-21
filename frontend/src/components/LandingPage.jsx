import React from "react";
import { Activity, ShieldAlert, Cpu, Layers, FileText, ArrowRight } from "lucide-react";

export default function LandingPage({ onLaunch }) {
  const stats = [
    { label: "Early Detection Accuracy", value: "98.4%", icon: ShieldAlert, color: "text-radiology-cyan" },
    { label: "VGG16 Inference Time", value: "<150ms", icon: Cpu, color: "text-indigo-400" },
    { label: "U-Net Segmenter Jaccard", value: "0.86 IoU", icon: Layers, color: "text-radiology-rose" }
  ];

  const steps = [
    {
      title: "01. Scan Ingestion",
      desc: "Upload local DICOM-converted axial lung CT images safely into the PACS local workspace.",
      icon: FileText
    },
    {
      title: "02. VGG16 Classification",
      desc: "Our neural network evaluates the scan to classify it as Normal or one of 3 major Cancer subtypes.",
      icon: Cpu
    },
    {
      title: "03. U-Net Segmenter",
      desc: "Generates a highly-precise pixel-level contour mapping of any suspected tumor regions.",
      icon: Layers
    },
    {
      title: "04. Clinical Report",
      desc: "Extracts tumor area in mm², sphericity, mean density, and compiles recommendation reports.",
      icon: Activity
    }
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-radiology-darkest scan-grid flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden">
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-radiology-cyan/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-radiology-rose/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main hero block */}
      <div className="max-w-4xl text-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-radiology-cyan/10 border border-radiology-cyan/30 text-radiology-cyan text-xs font-mono tracking-widest uppercase mb-8 shadow-neon-cyan animate-pulse">
          <Activity className="w-3.5 h-3.5" /> SECURE PACS INTEGRATION ACTIVATED
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white font-sans mb-6">
          Advanced Pulmonary Lesion <br />
          <span className="text-radiology-cyan glow-cyan">Detection & Segmentation</span>
        </h1>
        
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10 font-sans leading-relaxed">
          PulmaShield merges state-of-the-art Deep Learning pipelines with clinical PACS workstation viewports, offering real-time classification and translucent red U-Net tumor overlays.
        </p>

        {/* CTA */}
        <button
          onClick={onLaunch}
          className="group relative inline-flex items-center gap-3 px-8 py-4 bg-radiology-cyan hover:bg-cyan-400 text-black font-mono font-bold tracking-widest uppercase rounded shadow-neon-cyan transition-all duration-300 hover:scale-105"
        >
          Launch Workstation Console
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full mt-16 z-10">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-radiology-dark/80 border border-radiology-border rounded p-6 shadow-lg flex items-center gap-4 hover:border-radiology-cyan/30 transition-all">
            <div className={`p-3 rounded bg-radiology-panel/50 ${s.color}`}>
              <s.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-mono text-gray-500 uppercase tracking-wide">{s.label}</p>
              <p className="text-2xl font-bold text-white font-mono">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="max-w-4xl w-full mt-24 z-10">
        <h2 className="text-center text-sm font-mono text-gray-500 uppercase tracking-widest mb-10">
          // PIPELINE WORKFLOW METRIC SEGMENTS
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((st, idx) => (
            <div key={idx} className="bg-radiology-dark/40 border border-radiology-border/60 hover:border-radiology-border rounded p-5 transition-all">
              <div className="w-8 h-8 rounded bg-radiology-panel flex items-center justify-center text-radiology-cyan font-mono text-xs font-bold border border-radiology-border mb-4">
                <st.icon className="w-4 h-4" />
              </div>
              <h3 className="text-white font-mono text-sm font-bold mb-2 uppercase">{st.title}</h3>
              <p className="text-gray-400 text-xs font-sans leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
