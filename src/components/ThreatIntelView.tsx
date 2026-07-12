/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useLocalBackend } from "../contexts/LocalBackendContext";
import { Alert, ThreatIntel } from "../types";
import { Database, Plus, Trash2, Search } from "lucide-react";

interface ThreatIntelViewProps {
  threatIntel?: ThreatIntel[];
  onAddThreatIntel: (newIntel: Partial<ThreatIntel>) => void;
  onDeleteThreatIntel: (id: string) => void;
}

export default function ThreatIntelView({
  onAddThreatIntel,
  onDeleteThreatIntel
}: ThreatIntelViewProps) {
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const { localAlerts, localBackendAvailable } = useLocalBackend();
  const [liveIntel, setLiveIntel] = useState<ThreatIntel[]>([]);
  const [loading, setLoading] = useState(!localBackendAvailable);
  const [backendError, setBackendError] = useState<string | null>(localBackendAvailable ? null : "Live backend unavailable");
  
  // New Intel States
  const [indicator, setIndicator] = useState("");
  const [type, setType] = useState<"IP" | "Domain" | "FileHash" | "Email">("IP");
  const [malware, setMalware] = useState("");
  const [score, setScore] = useState(85);
  const [desc, setDesc] = useState("");

  const handleAddIntel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!indicator) return;

    onAddThreatIntel({
      indicator,
      type,
      malwareFamily: malware || "Unclassified Threat ThreatActor",
      threatScore: Number(score),
      description: desc || "Threat indicator captured under SOC active response operations."
    });

    // Reset Form
    setIndicator("");
    setMalware("");
    setDesc("");
    setShowAddForm(false);
  };

  useEffect(() => {
    if (!localBackendAvailable) {
      setBackendError("Live backend unavailable");
      setLiveIntel([]);
      setLoading(false);
      return;
    }

    const mappedIntel = (localAlerts || []).map((alert) => ({
      id: alert.id,
      indicator: alert.ipAddress || alert.hostname || alert.source || "Unknown IOC",
      type: "IP" as const,
      malwareFamily: alert.category || "Unclassified Threat ThreatActor",
      threatScore: (() => {
        switch (alert.severity) {
          case "CRITICAL":
            return 100;
          case "HIGH":
            return 80;
          case "MEDIUM":
            return 60;
          default:
            return 30;
        }
      })(),
      description: alert.description || "",
      source: alert.source || "",
    }));

    setLiveIntel(mappedIntel);
    setBackendError(null);
    setLoading(false);
  }, [localAlerts, localBackendAvailable]);


  const filteredIntel = liveIntel.filter(ti =>
    ti.indicator.toLowerCase().includes(search.toLowerCase()) ||
    ti.malwareFamily?.toLowerCase().includes(search.toLowerCase()) ||
    ti.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Database className="w-6 h-6 text-blue-400" />
            Threat Intelligence Feed
          </h2>
          <p className="text-xs text-slate-400">
            Enterprise database of malicious Indicators of Compromise (IOCs) captured locally.
          </p>
        </div>
        <button
          id="btn-intel-form-toggle"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? "Close Form" : "Import Intel Indicator"}
        </button>
      </div>

      {/* Add Form Block */}
      {showAddForm && (
        <form onSubmit={handleAddIntel} className="p-5 rounded-2xl glass border border-white/5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Import Indicator of Compromise (IOC)</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">IOC Indicator / IP / Hash *</label>
              <input
                type="text"
                id="intel-indicator-input"
                required
                value={indicator}
                onChange={(e) => setIndicator(e.target.value)}
                placeholder="e.g. 192.0.2.14, malware.com, sha256..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Indicator Type</label>
              <select
                id="intel-type-select"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as "IP" | "Domain" | "FileHash" | "Email")
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="IP">IP Address</option>
                <option value="Domain">Domain Address</option>
                <option value="FileHash">File Hash (SHA256)</option>
                <option value="Email">Email Address</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Malware Family / Actor Classification</label>
              <input
                type="text"
                id="intel-malware-input"
                value={malware}
                onChange={(e) => setMalware(e.target.value)}
                placeholder="e.g. Cobalt Strike, LockBit"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 font-mono block mb-1">Intelligence Description / Context</label>
              <input
                type="text"
                id="intel-desc-input"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Discovered staging commands, associated malware families, staging IPs..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Malicious Threat Score (0-100): {score}</label>
              <input
                type="range"
                id="intel-score-range"
                min="1"
                max="100"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-3"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="intel-submit-btn"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Confirm Indicator Import
            </button>
          </div>
        </form>
      )}

      {/* Intelligence Search Bar */}
      <div className="p-4 rounded-xl glass border border-white/5 flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-500 shrink-0" />
        <input
          type="text"
          id="intel-search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search global intelligence indexes for malicious indicators, malware families, actors..."
          className="w-full bg-slate-900/40 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-100 focus:outline-none placeholder-slate-500"
        />
      </div>

      {loading && (
        <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 px-3 py-2 text-[10px] font-mono text-blue-300">
          Loading Threat Intelligence...
        </div>
      )}
      {!loading && backendError && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 px-3 py-2 text-[10px] font-mono text-amber-300">
          Live backend unavailable
        </div>
      )}

      {/* Database Indicators Table */}
      <div className="rounded-2xl glass border border-white/5 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/30 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800/80">
              <tr>
                <th className="py-3.5 px-4 w-36">Threat Level</th>
                <th className="py-3.5 px-4">IOC Indicator</th>
                <th className="py-3.5 px-4 w-28">Type</th>
                <th className="py-3.5 px-4">Malware / ThreatActor</th>
                <th className="py-3.5 px-4">Feed Source</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {filteredIntel.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 font-mono">
                    No matching threat indicators compiled.
                  </td>
                </tr>
              ) : (
                filteredIntel.map((ti) => {
                  const isSevere = ti.threatScore >= 80;
                  const isMed = ti.threatScore >= 50 && ti.threatScore < 80;
                  
                  return (
                    <tr key={ti.id} className="hover:bg-slate-900/15 transition-all">
                      <td className="py-4 px-4 font-mono">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${isSevere ? 'bg-red-500' : isMed ? 'bg-amber-500' : 'bg-blue-500'}`} />
                          <span className={`font-bold ${isSevere ? 'text-red-400' : isMed ? 'text-amber-400' : 'text-blue-400'}`}>
                            {ti.threatScore}% Malicious
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-slate-200">
                        {ti.indicator}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[9px] uppercase border border-slate-700/50">
                          {ti.type}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-sans text-slate-300 font-medium">
                        {ti.malwareFamily}
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-500 text-[11px]">
                        {ti.source}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          id={`btn-intel-delete-${ti.id}`}
                          onClick={() => onDeleteThreatIntel(ti.id)}
                          className="p-1.5 rounded bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 hover:text-rose-300 border border-rose-950/40"
                          title="Delete intelligence record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
