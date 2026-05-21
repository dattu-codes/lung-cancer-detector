import React, { useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw, AlertTriangle, CheckCircle, Crosshair, Eye, EyeOff } from "lucide-react";
import UploadArea from "./UploadArea";

export default function Dashboard({
  session,
  setSession,
  analyzing,
  setAnalyzing,
  error,
  setError,
  mode
}) {
  const [zoomScale, setZoomScale] = useState(1);
  const [showOverlay, setShowOverlay] = useState(true);
  const [hoverCoords, setHoverCoords] = useState(null);

  // Handle mouse move to display crosshairs in sync
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHoverCoords({ x, y });
  };

  const handleMouseLeave = () => {
    setHoverCoords(null);
  };

  const handleZoomIn = () => {
    if (zoomScale < 3.0) setZoomScale((prev) => prev + 0.25);
  };

  const handleZoomOut = () => {
    if (zoomScale > 0.75) setZoomScale((prev) => prev - 0.25);
  };

  const handleZoomReset = () => {
    setZoomScale(1.0);
  };

  // State triggers for new uploads
  const handleAnalysisStart = () => {
    setError(null);
    setSession(null);
  };

  const handleAnalysisComplete = (data) => {
    setSession(data);
    setAnalyzing(false);
  };

  const handleAnalysisError = (errMessage) => {
    setError(errMessage);
    setAnalyzing(false);
  };

  const isCancer = session?.status === "Cancerous";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 p-6 min-h-[calc(100vh-80px)] bg-radiology-darkest">
      
      {/* COLUMN 1: Upload & Sample Scans Panel */}
      <div className="xl:col-span-1 flex flex-col gap-6">
        <div className="bg-radiology-dark border border-radiology-border rounded-lg p-5 shadow-lg">
          <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4 border-b border-radiology-border/60 pb-2">
            // Scan Ingestion Portal
          </h2>
          <UploadArea
            onAnalysisStart={handleAnalysisStart}
            onAnalysisComplete={handleAnalysisComplete}
            onError={handleAnalysisError}
            setAnalyzing={setAnalyzing}
          />
        </div>
        
        {/* Error panel */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 font-mono text-xs flex gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <span className="font-bold">SYSTEM ERROR:</span> {error}
            </div>
          </div>
        )}
      </div>

      {/* COLUMNS 2 & 3: Double PACS Viewport */}
      <div className="xl:col-span-2 flex flex-col gap-4 bg-radiology-dark border border-radiology-border rounded-lg p-5 shadow-lg">
        
        {/* PACS Toolbar */}
        <div className="flex items-center justify-between border-b border-radiology-border pb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-radiology-cyan" />
            <h2 className="text-xs font-mono text-white uppercase tracking-widest font-bold">
              PACS Dual-Viewport Console
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleZoomIn}
              disabled={!session}
              className="p-2 rounded bg-radiology-panel border border-radiology-border hover:border-radiology-cyan hover:text-radiology-cyan disabled:opacity-40 disabled:hover:border-radiology-border disabled:hover:text-gray-400 transition-all text-gray-300"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              disabled={!session}
              className="p-2 rounded bg-radiology-panel border border-radiology-border hover:border-radiology-cyan hover:text-radiology-cyan disabled:opacity-40 disabled:hover:border-radiology-border disabled:hover:text-gray-400 transition-all text-gray-300"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomReset}
              disabled={!session}
              className="p-2 rounded bg-radiology-panel border border-radiology-border hover:border-radiology-cyan hover:text-radiology-cyan disabled:opacity-40 disabled:hover:border-radiology-border disabled:hover:text-gray-400 transition-all text-gray-300"
              title="Reset Viewport"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="border-l border-radiology-border h-6 mx-1" />
            <button
              onClick={() => setShowOverlay(!showOverlay)}
              disabled={!session || !isCancer}
              className={`flex items-center gap-1.5 px-3 py-2 rounded text-xs font-mono border transition-all ${
                !session || !isCancer
                  ? "border-radiology-border text-gray-600 cursor-not-allowed"
                  : showOverlay
                  ? "bg-radiology-rose/10 border-radiology-rose/40 text-radiology-rose shadow-neon-rose"
                  : "bg-radiology-panel border-radiology-border text-gray-300 hover:border-radiology-rose/50"
              }`}
              title="Toggle Tumor Overlay"
            >
              {showOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>OVERLAY</span>
            </button>
          </div>
        </div>

        {/* Viewport Canvas Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-center justify-center min-h-[300px]">
          
          {/* VIEWPORT A: Original CT */}
          <div className="flex flex-col h-full border border-radiology-border rounded overflow-hidden bg-black relative">
            <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-black/60 border border-radiology-border rounded text-[9px] font-mono text-gray-400 uppercase tracking-widest">
              Viewport A // Original CT
            </div>
            
            <div
              className="flex-1 flex items-center justify-center overflow-hidden relative cursor-crosshair min-h-[250px]"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {analyzing ? (
                <div className="text-center font-mono text-xs text-radiology-cyan animate-pulse">
                  ACQUIRING IMAGING MATRIX...
                </div>
              ) : session ? (
                <div
                  className="relative transition-transform duration-200 ease-out"
                  style={{ transform: `scale(${zoomScale})` }}
                >
                  <img
                    src={session.original_image_url}
                    alt="Original Scan"
                    className="max-h-[350px] w-auto object-contain select-none"
                    draggable="false"
                  />
                  {/* Synchronized Crosshair */}
                  {hoverCoords && (
                    <>
                      <div
                        className="absolute left-0 right-0 border-t border-dashed border-radiology-cyan/40 pointer-events-none"
                        style={{ top: `${hoverCoords.y}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 border-l border-dashed border-radiology-cyan/40 pointer-events-none"
                        style={{ left: `${hoverCoords.x}%` }}
                      />
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center font-mono text-xs text-gray-600 uppercase tracking-widest">
                  No scan loaded in Viewport A
                </div>
              )}
            </div>
          </div>

          {/* VIEWPORT B: Segmented Overlays */}
          <div className="flex flex-col h-full border border-radiology-border rounded overflow-hidden bg-black relative">
            <div className="absolute top-2 left-2 z-10 px-1.5 py-0.5 bg-black/60 border border-radiology-border rounded text-[9px] font-mono text-gray-400 uppercase tracking-widest">
              Viewport B // Segmented
            </div>
            
            <div
              className="flex-1 flex items-center justify-center overflow-hidden relative cursor-crosshair min-h-[250px]"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {analyzing ? (
                <div className="text-center font-mono text-xs text-radiology-rose animate-pulse">
                  SEGMENTING SUSPECTED MASSES...
                </div>
              ) : session ? (
                <div
                  className="relative transition-transform duration-200 ease-out"
                  style={{ transform: `scale(${zoomScale})` }}
                >
                  <img
                    src={
                      showOverlay && isCancer
                        ? session.overlay_image_url
                        : session.original_image_url
                    }
                    alt="Segmented Viewport"
                    className="max-h-[350px] w-auto object-contain select-none"
                    draggable="false"
                  />
                  {/* Synchronized Crosshair */}
                  {hoverCoords && (
                    <>
                      <div
                        className="absolute left-0 right-0 border-t border-dashed border-radiology-cyan/40 pointer-events-none"
                        style={{ top: `${hoverCoords.y}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 border-l border-dashed border-radiology-cyan/40 pointer-events-none"
                        style={{ left: `${hoverCoords.x}%` }}
                      />
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center font-mono text-xs text-gray-600 uppercase tracking-widest">
                  No scan loaded in Viewport B
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* COLUMN 4: Diagnostic Reports & Quantitative Analytics */}
      <div className="xl:col-span-1 flex flex-col gap-6">
        
        {/* Diagnostics Card */}
        <div className="bg-radiology-dark border border-radiology-border rounded-lg p-5 shadow-lg">
          <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4 border-b border-radiology-border/60 pb-2">
            // Diagnostics Panel
          </h2>

          {session ? (
            <div className="space-y-5">
              {/* Alert Status */}
              <div className={`p-4 rounded border flex items-center gap-3 ${
                isCancer 
                  ? "bg-radiology-rose/10 border-radiology-rose/30 text-radiology-rose shadow-neon-rose" 
                  : "bg-radiology-emerald/10 border-radiology-emerald/30 text-radiology-emerald shadow-neon-emerald"
              }`}>
                {isCancer ? (
                  <AlertTriangle className="w-6 h-6 flex-shrink-0 animate-pulse" />
                ) : (
                  <CheckCircle className="w-6 h-6 flex-shrink-0" />
                )}
                <div>
                  <h3 className="font-mono text-sm font-bold uppercase tracking-wider">
                    {session.status} DETECTED
                  </h3>
                  <p className="text-[10px] text-gray-400 uppercase font-mono mt-0.5">
                    {session.class_name}
                  </p>
                </div>
              </div>

              {/* Confidence Meter */}
              <div>
                <div className="flex justify-between items-center text-xs font-mono mb-1.5">
                  <span className="text-gray-400">CLASSIFICATION CONFIDENCE:</span>
                  <span className="font-bold text-white">{session.confidence}%</span>
                </div>
                <div className="w-full bg-radiology-panel h-2 rounded border border-radiology-border overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isCancer ? "bg-radiology-rose" : "bg-radiology-emerald"
                    }`}
                    style={{ width: `${session.confidence}%` }}
                  />
                </div>
              </div>

              {/* Quantitative Metrics */}
              <div className="bg-radiology-panel/50 border border-radiology-border rounded p-3 space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">TUMOR AREA (PX):</span>
                  <span className="text-white font-bold">{session.metrics.tumor_area_px} px</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">TUMOR AREA (MM²):</span>
                  <span className="text-white font-bold">{session.metrics.tumor_area_mm2} mm²</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">MEAN INTENSITY:</span>
                  <span className="text-white font-bold">{session.metrics.mean_intensity} Hounsfield</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">SPHERICITY:</span>
                  <span className="text-white font-bold">{session.metrics.sphericity}</span>
                </div>
              </div>

              {/* Clinician Recommendation */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                  // Recommendation Protocol
                </span>
                <p className="p-3 bg-radiology-darkest border border-radiology-border/60 rounded text-xs text-gray-300 font-sans leading-relaxed">
                  {session.recommendation}
                </p>
              </div>

            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 font-mono text-xs">
              Awaiting CT Scan analysis results...
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
