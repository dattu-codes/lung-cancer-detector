import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import HistoryTab from "./components/HistoryTab";
import AboutPage from "./components/AboutPage";

export default function App() {
  const [activeTab, setActiveTab] = useState("landing");
  const [currentSession, setCurrentSession] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [demoMode, setDemoMode] = useState(true);

  // Check backend server status and run mode
  useEffect(() => {
    fetch("/api/samples")
      .then((res) => {
        if (res.ok) {
          // Standard server running.
          // By default we check if models exist, if backend runs it sets demoMode or checks weights.
          // Since weights are missing in standard setup, it'll run in simulated mode.
          // Let's assume true unless backend specifies otherwise.
          setDemoMode(true); 
        }
      })
      .catch((err) => {
        console.error("Backend offline. Running in Demo Mock State.", err);
      });
  }, []);

  const handleReloadSession = (sessionData) => {
    setCurrentSession(sessionData);
    setActiveTab("workstation"); // Jump to workstation dashboard to inspect the loaded session
  };

  return (
    <div className="min-h-screen bg-radiology-darkest text-gray-200 flex flex-col font-sans selection:bg-radiology-cyan/35">
      
      {/* Navigation Header (only hidden on splash landing screen to keep layout cinematic, or shown always) */}
      {activeTab !== "landing" && (
        <Header activeTab={activeTab} setActiveTab={setActiveTab} demoMode={demoMode} />
      )}

      {/* Pages Router */}
      <main className="flex-1">
        {activeTab === "landing" && (
          <LandingPage onLaunch={() => setActiveTab("workstation")} />
        )}

        {activeTab === "workstation" && (
          <Dashboard
            session={currentSession}
            setSession={setCurrentSession}
            analyzing={analyzing}
            setAnalyzing={setAnalyzing}
            error={error}
            setError={setError}
            mode={demoMode}
          />
        )}

        {activeTab === "history" && (
          <div className="max-w-5xl mx-auto p-6 space-y-6">
            <div className="border-b border-radiology-border pb-3">
              <h2 className="text-xl font-bold font-mono text-white">Clinical Session Registry</h2>
              <p className="text-[10px] text-gray-500 font-mono tracking-wider uppercase mt-0.5">
                INSPECT AND RE-EVALUATE PREVIOUS PACS SEGMENTATIONS
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <HistoryTab
                  onReloadSession={handleReloadSession}
                  activeSessionId={currentSession?.session_id}
                />
              </div>
              <div className="md:col-span-2 bg-radiology-dark border border-radiology-border rounded-lg p-6 flex flex-col items-center justify-center text-center text-gray-500 min-h-[400px]">
                {currentSession ? (
                  <div className="w-full space-y-6">
                    <h3 className="text-sm font-mono text-white uppercase tracking-wider text-left border-b border-radiology-border/60 pb-2">
                      Selected Session Details: {currentSession.session_id.split("-")[0]}
                    </h3>
                    
                    {/* Viewports Preview */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="border border-radiology-border rounded overflow-hidden bg-black p-1">
                        <p className="text-[9px] font-mono text-gray-500 mb-1">ORIGINAL SCAN</p>
                        <img src={currentSession.original_image_url} alt="Original" className="max-h-[220px] mx-auto" />
                      </div>
                      <div className="border border-radiology-border rounded overflow-hidden bg-black p-1">
                        <p className="text-[9px] font-mono text-gray-500 mb-1">OVERLAY MAPPING</p>
                        <img src={currentSession.overlay_image_url} alt="Overlay" className="max-h-[220px] mx-auto" />
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                      <div className="bg-radiology-panel/40 p-3 rounded border border-radiology-border">
                        <p className="text-[9px] font-mono text-gray-500 uppercase">SUBTYPE</p>
                        <p className="text-sm font-bold text-white font-mono">{currentSession.class_name}</p>
                      </div>
                      <div className="bg-radiology-panel/40 p-3 rounded border border-radiology-border">
                        <p className="text-[9px] font-mono text-gray-500 uppercase">CONFIDENCE</p>
                        <p className="text-sm font-bold text-white font-mono">{currentSession.confidence}%</p>
                      </div>
                      <div className="bg-radiology-panel/40 p-3 rounded border border-radiology-border">
                        <p className="text-[9px] font-mono text-gray-500 uppercase">TUMOR AREA</p>
                        <p className="text-sm font-bold text-white font-mono">{currentSession.metrics.tumor_area_mm2} mm²</p>
                      </div>
                      <div className="bg-radiology-panel/40 p-3 rounded border border-radiology-border">
                        <p className="text-[9px] font-mono text-gray-500 uppercase">SPHERICITY</p>
                        <p className="text-sm font-bold text-white font-mono">{currentSession.metrics.sphericity}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab("workstation")}
                      className="px-5 py-2.5 bg-radiology-cyan text-black font-mono font-bold uppercase rounded text-xs shadow-neon-cyan hover:bg-cyan-400 transition-all"
                    >
                      Inspect in Live Workstation Console
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="font-mono text-xs mb-2">NO REGISTRY RECORD LOADED</p>
                    <p className="text-xs max-w-sm">Select a session card on the left sidebar to review full clinical telemetry and high-resolution viewports.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "about" && <AboutPage />}
      </main>
      
      {/* Workspace Status Bar */}
      <footer className="border-t border-radiology-border bg-radiology-darkest/80 py-2.5 px-6 flex items-center justify-between text-[10px] font-mono text-gray-600">
        <span>WORKSTATION HOST: LOCALHOST:3000 // BACKEND: LOCALHOST:8000</span>
        <span>PULMASHIELD CLOUD STAGING ENCRYPTED</span>
      </footer>
    </div>
  );
}
