import React, { useState, useEffect } from "react";
import { Trash2, FileClock, ChevronRight, Activity, Calendar } from "lucide-react";

export default function HistoryTab({ onReloadSession, activeSessionId }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = () => {
    setLoading(true);
    fetch("/api/history")
      .then((res) => res.json())
      .then((data) => {
        setHistory(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching session history:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHistory();
  }, [activeSessionId]); // Refetch if active session updates (e.g. new prediction made)

  const handleDelete = (e, sessionId) => {
    e.stopPropagation(); // Avoid selecting/reloading session on delete click
    if (!confirm("Are you sure you want to delete this session record?")) return;

    fetch(`/api/history/${sessionId}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Delete failed");
        setHistory(history.filter((s) => s.session_id !== sessionId));
      })
      .catch((err) => {
        alert("Failed to delete session record.");
      });
  };

  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500 font-mono text-xs">
        <Activity className="w-5 h-5 text-radiology-cyan animate-spin mb-2" />
        LOADING PACS HISTORY LOGS...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-radiology-dark border border-radiology-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-radiology-panel/50 border-b border-radiology-border flex items-center gap-2">
        <FileClock className="w-4 h-4 text-radiology-cyan" />
        <h3 className="text-xs font-mono text-white uppercase tracking-widest font-bold">
          Workspace Session Registry
        </h3>
        <span className="ml-auto text-[10px] font-mono bg-radiology-panel px-1.5 py-0.5 rounded text-gray-400">
          {history.length} records
        </span>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 max-h-[500px]">
        {history.map((h) => {
          const isActive = h.session_id === activeSessionId;
          const isCancer = h.status === "Cancerous";

          return (
            <div
              key={h.session_id}
              onClick={() => onReloadSession(h)}
              className={`group flex items-center gap-3 p-2.5 rounded border cursor-pointer transition-all duration-200 ${
                isActive
                  ? "bg-radiology-cyan/5 border-radiology-cyan/60"
                  : "bg-radiology-panel/20 border-radiology-border/60 hover:bg-radiology-panel/40 hover:border-gray-500"
              }`}
            >
              {/* Thumbnail */}
              <div className="w-12 h-12 rounded overflow-hidden bg-black border border-radiology-border flex-shrink-0 relative">
                <img
                  src={h.overlay_image_url}
                  alt={h.class_name}
                  className="w-full h-full object-cover opacity-80"
                />
              </div>

              {/* Session Meta */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className={`text-[10px] font-mono px-1 rounded uppercase tracking-wider font-bold ${
                    isCancer 
                      ? "bg-radiology-rose/15 text-radiology-rose" 
                      : "bg-radiology-emerald/15 text-radiology-emerald"
                  }`}>
                    {h.class_name.split(" ")[0]}
                  </span>
                  <span className="text-[9px] font-mono text-gray-500">
                    Conf: {h.confidence}%
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[9px] text-gray-500 font-mono">
                  <Calendar className="w-2.5 h-2.5" />
                  {formatDate(h.timestamp)}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={(e) => handleDelete(e, h.session_id)}
                  className="p-1.5 rounded hover:bg-red-500/10 text-gray-600 hover:text-red-400 transition-colors"
                  title="Delete record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
              </div>
            </div>
          );
        })}

        {history.length === 0 && (
          <div className="text-center py-12 text-gray-600 font-mono text-xs">
            No local session history found.
          </div>
        )}
      </div>
    </div>
  );
}
