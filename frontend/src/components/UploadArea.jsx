import React, { useState, useEffect } from "react";
import { Upload, FileImage, ShieldAlert, Sparkles, RefreshCw } from "lucide-react";

export default function UploadArea({ onAnalysisStart, onAnalysisComplete, onError, setAnalyzing }) {
  const [samples, setSamples] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(true);

  // Fetch sample scans from backend on mount
  useEffect(() => {
    fetch("/api/samples")
      .then((res) => res.json())
      .then((data) => {
        setSamples(data);
        setLoadingSamples(false);
      })
      .catch((err) => {
        console.error("Failed to load sample scans:", err);
        setLoadingSamples(false);
      });
  }, []);

  const handleFileUpload = (file) => {
    if (!file) return;

    // Validate type (Images only)
    if (!file.type.startsWith("image/")) {
      onError("Invalid file type. Please upload a chest CT scan image (PNG/JPG).");
      return;
    }

    // Validate size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      onError("File size exceeds 10MB limit.");
      return;
    }

    setAnalyzing(true);
    onAnalysisStart();

    const formData = new FormData();
    formData.append("file", file);

    fetch("/api/predict", {
      method: "POST",
      body: formData,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Inference failed.");
        return res.json();
      })
      .then((data) => {
        onAnalysisComplete(data);
      })
      .catch((err) => {
        onError("Analysis failed. Please ensure the backend is running and try again.");
      });
  };

  const handleSampleClick = (sampleFilename) => {
    setAnalyzing(true);
    onAnalysisStart();

    const formData = new FormData();
    formData.append("sample_filename", sampleFilename);

    fetch("/api/predict", {
      method: "POST",
      body: formData,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Inference failed on sample scan.");
        return res.json();
      })
      .then((data) => {
        onAnalysisComplete(data);
      })
      .catch((err) => {
        onError("Failed to analyze sample. Please check backend connection.");
      });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Drag & Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
          }
        }}
        className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[220px] ${
          isDragOver
            ? "border-radiology-cyan bg-radiology-cyan/5 shadow-neon-cyan"
            : "border-radiology-border hover:border-gray-500 hover:bg-radiology-panel/20"
        }`}
        onClick={() => document.getElementById("ct-uploader").click()}
      >
        <input
          type="file"
          id="ct-uploader"
          className="hidden"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />
        
        <div className="p-4 rounded bg-radiology-panel mb-4 border border-radiology-border">
          <Upload className="w-8 h-8 text-radiology-cyan animate-bounce" />
        </div>
        
        <h3 className="text-white font-mono text-sm uppercase font-bold tracking-wider mb-2">
          Ingest Custom Axial Scan
        </h3>
        
        <p className="text-xs text-gray-500 max-w-xs font-sans leading-relaxed mb-1">
          Drag and drop chest CT slice or click to search computer.
        </p>
        
        <p className="text-[10px] text-gray-600 font-mono">
          PNG, JPG, OR DICOM-CONVERTED IMAGES (MAX 10MB)
        </p>
      </div>

      {/* Sample CT Gallery */}
      <div className="bg-radiology-dark border border-radiology-border rounded p-4">
        <div className="flex items-center justify-between mb-4 border-b border-radiology-border/60 pb-2">
          <h3 className="text-xs font-mono text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-radiology-cyan" /> Pre-loaded Sample Library
          </h3>
          {loadingSamples && <RefreshCw className="w-3 h-3 text-gray-400 animate-spin" />}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {samples.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSampleClick(s.filename)}
              className="group flex flex-col items-center bg-radiology-panel/40 border border-radiology-border/50 hover:border-radiology-cyan/50 hover:bg-radiology-panel rounded p-2 text-left transition-all duration-200"
            >
              {/* Thumbnail */}
              <div className="w-full aspect-square bg-black border border-radiology-border rounded overflow-hidden mb-2 relative">
                <img
                  src={s.url}
                  alt={s.class_name}
                  className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                <span className={`absolute bottom-1 right-1 text-[9px] font-mono px-1 rounded uppercase tracking-widest ${
                  s.status === "Normal" 
                    ? "bg-radiology-emerald/20 text-radiology-emerald border border-radiology-emerald/40" 
                    : "bg-radiology-rose/20 text-radiology-rose border border-radiology-rose/40"
                }`}>
                  {s.class_name.split(" ")[0]}
                </span>
              </div>
              <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider truncate w-full group-hover:text-white">
                {s.class_name}
              </span>
              <span className="text-[9px] font-mono text-gray-600 truncate w-full">
                Conf: {s.confidence}%
              </span>
            </button>
          ))}
          {!loadingSamples && samples.length === 0 && (
            <div className="col-span-2 text-center py-4 text-xs font-mono text-gray-600">
              No samples loaded. Start backend server.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
