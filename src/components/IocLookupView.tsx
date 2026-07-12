/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ThreatIntel } from "../types";
import { Search, ShieldAlert, CheckCircle, Database, Sparkles, Loader2 } from "lucide-react";

interface IocLookupViewProps {
  threatIntel: ThreatIntel[];
}

export default function IocLookupView({ threatIntel }: IocLookupViewProps) {
  const [query, setQuery] = useState("");
  const [localResult, setLocalResult] = useState<ThreatIntel | null>(null);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearched(true);
    setAiResult(null);

    // 1. Check local threat database
    const matched = threatIntel.find(
      ti => ti.indicator.toLowerCase().trim() === query.toLowerCase().trim()
    );

    if (matched) {
      setLocalResult(matched);
    } else {
      setLocalResult(null);
    }
  };

  const handleAiGroundingLookup = async () => {
    if (!query.trim()) return;
    setAiLoading(true);
    setAiResult(null);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Can you do a threat intelligence lookup and security analysis for this indicator of compromise (IOC)? Indicator: ${query}. Please explain what threats, CVEs, malware, or hosting blocks it might correspond to. Format with structured headers.`
        })
      });
      const data = await response.json();
      setAiResult(data.response);
    } catch (err) {
      console.error(err);
      setAiResult("Forensic AI engine lookup timed out. Please configure standard internet integration gateways.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Search className="w-6 h-6 text-blue-400" />
          IOC Threat Lookup Engine
        </h2>
        <p className="text-xs text-slate-400">
          Cross-reference suspicious IP addresses, URLs, domains, or file hashes against global threat indexes.
        </p>
      </div>

      {/* Main Form Center Card */}
      <div className="p-8 rounded-2xl glass border border-white/5 shadow-xl flex flex-col items-center justify-center max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-1 max-w-lg">
          <h3 className="text-base font-bold text-slate-200">Aegis Threat Intelligence Engine</h3>
          <p className="text-xs text-slate-500">
            Submit volatile indicators. The engine maps results directly against corporate security threat bases and invokes Gemini intelligence models.
          </p>
        </div>

        <form onSubmit={handleLookup} className="w-full flex gap-3">
          <input
            type="text"
            id="ioc-lookup-input"
            required
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. 185.190.140.22, tunneling-threat.biz, f892ecba82c9e7829d10eefab99120ce9a12bc..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            id="btn-ioc-lookup-submit"
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
          >
            Query Indicator
          </button>
        </form>

        {/* Quick Tags for Demonstration */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] text-slate-500 font-mono">
          <span>Staged Presets:</span>
          <button 
            id="btn-preset-ip"
            type="button" 
            onClick={() => { setQuery("185.190.140.22"); }} 
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
          >
            185.190.140.22 (IP)
          </button>
          <button 
            id="btn-preset-domain"
            type="button" 
            onClick={() => { setQuery("tunneling-threat.biz"); }} 
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
          >
            tunneling-threat.biz (Domain)
          </button>
        </div>
      </div>

      {/* Results Box */}
      {searched && (
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Local Matching Panel */}
          <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl space-y-4">
            <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1">
              <Database className="w-4 h-4 text-blue-400" />
              Corporate Threat Intel DB Match
            </h4>

            {localResult ? (
              <div className="space-y-4 pt-2">
                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-800/30 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950/40 text-red-300 border border-rose-500/30">
                      THREAT: {localResult.threatScore}% MALICIOUS
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase">{localResult.type} Match</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 font-mono truncate">{localResult.indicator}</h4>
                  <p className="text-xs text-slate-300 font-medium">Family: {localResult.malwareFamily}</p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-400">
                  <p><strong>First Observed:</strong> {new Date(localResult.firstSeen).toLocaleDateString()}</p>
                  <p><strong>Intelligence Feed:</strong> {localResult.source}</p>
                  <p className="leading-relaxed"><strong>Forensic Context:</strong> {localResult.description}</p>
                </div>
              </div>
            ) : (
              <div className="p-10 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 text-xs font-mono">
                No matching IOC record located in localized company SIEM tables.
              </div>
            )}
          </div>

          {/* AI Grounded Intel Panel */}
          <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <h4 className="text-xs uppercase font-mono tracking-wider text-purple-400 flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                AegisAI Cloud Intelligence Lookup
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Use Gemini reasoning models to analyze general CVE indicators and threats.</p>
            </div>

            <div className="flex-1 my-2 overflow-y-auto max-h-[220px] bg-slate-950/40 p-4 rounded-xl border border-slate-900/60 font-sans text-xs text-slate-300 leading-relaxed whitespace-pre-wrap scrollbar-thin scrollbar-thumb-slate-800">
              {aiLoading ? (
                <div className="flex flex-col items-center justify-center py-10 space-y-3 font-mono text-slate-500">
                  <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
                  <span>Generating global vector mapping...</span>
                </div>
              ) : aiResult ? (
                aiResult
              ) : (
                <span className="text-slate-500 font-mono">Click lookup below to invoke deep Gemini analysis on indicator.</span>
              )}
            </div>

            <button
              id="btn-ai-lookup-ground"
              onClick={handleAiGroundingLookup}
              disabled={aiLoading}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Trigger AI Cloud Grounding Lookup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
