/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, type MouseEvent } from "react";
import { Alert, AlertSeverity } from "../types";
import { Brain, Sparkles, Send, ShieldAlert, CheckCircle, Terminal, HelpCircle, Loader2 } from "lucide-react";

interface AIIncidentAnalysisViewProps {
  alerts: Alert[];
  selectedAlert: Alert | null;
  setSelectedAlert: (alert: Alert | null) => void;
  onUpdateAlert: (id: string, updates: Partial<Alert>) => void;
}

interface ChatMessage {
  sender: "user" | "ai";
  text: string;
}

export default function AIIncidentAnalysisView({
  alerts,
  selectedAlert,
  setSelectedAlert,
  onUpdateAlert
}: AIIncidentAnalysisViewProps) {
  // Analytical playbooks & explanation generation states
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [loadingRemediation, setLoadingRemediation] = useState(false);

  // Chat conversation state
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "AegisAI Active Security Agent online. Select an alert above for targeted forensic explanations or input system queries directly."
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const handleSelectAlert = (id: string) => {
    const alert = alerts.find(a => a.id === id) || null;
    setSelectedAlert(alert);
  };

  const handleTriggerExplanation = async (event?: MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    if (!selectedAlert) return;
    setLoadingExplanation(true);
    try {
      const res = await fetch("/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertId: selectedAlert.id,
          alert: selectedAlert,
          mode: "explain"
        })
      });
      const data = await res.json();
      console.log('[UI] analyze response', data);
      const explanation = data.explanation || data.reasoning || data.summary;
      if (explanation) {
        onUpdateAlert(selectedAlert.id, { aiExplanation: explanation });
        // Update local object to show in UI immediately
        setSelectedAlert({ ...selectedAlert, aiExplanation: explanation });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingExplanation(false);
    }
  };

  const handleTriggerRemediation = async (event?: MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    if (!selectedAlert) return;
    setLoadingRemediation(true);
    try {
      const res = await fetch("/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertId: selectedAlert.id,
          alert: selectedAlert,
          mode: "remediate"
        })
      });
      const data = await res.json();
      console.log('[UI] remediate response', data);
      const remediation = data.remediation || data.remediationText || data.reremediation;
      if (remediation) {
        onUpdateAlert(selectedAlert.id, { aiRemediation: remediation });
        // Update local object to show in UI immediately
        setSelectedAlert({ ...selectedAlert, aiRemediation: remediation });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRemediation(false);
    }
  };

  const handleSendChat = async (messageText: string = chatInput) => {
    if (!messageText.trim()) return;
    
    const userMsg = messageText;
    setChatInput("");
    setChatHistory(prev => [...prev, { sender: "user", text: userMsg }]);
    setChatLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          context: selectedAlert ? { 
            alertId: selectedAlert.id, 
            alertTitle: selectedAlert.title, 
            hostname: selectedAlert.hostname, 
            severity: selectedAlert.severity,
            description: selectedAlert.description 
          } : {}
        })
      });
      const data = await response.json();
      setChatHistory(prev => [...prev, { sender: "ai", text: data.response }]);
    } catch (err) {
      console.error(err);
      setChatHistory(prev => [...prev, { sender: "ai", text: "Forensic transmission disrupted. Verify AI endpoint routing configurations." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const suggestedPrompts = [
    "Summarize current critical database events",
    "Find suspicious indicators on host SQL-PROD-01",
    "Identify top CVE vulnerability targets this month",
    "What are the remediation steps for SSH brute forcing?"
  ];

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-400" />
          AI Incident Analysis
        </h2>
        <p className="text-xs text-slate-400">
          Agentic AI security orchestrations mapping raw endpoint data to remediations.
        </p>
      </div>

      {/* Main Analytical Playground Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Hand: Alert Triage Pane */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl flex flex-col space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Agent Alert Analyzer
            </h3>

            {/* Select Alert Selector */}
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1">Target Forensic Alert Queue</label>
              <select
                id="ai-select-alert"
                value={selectedAlert ? selectedAlert.id : ""}
                onChange={(e) => handleSelectAlert(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              >
                <option value="">-- Choose active ingested alert to analyze --</option>
                {alerts.map(a => (
                  <option key={a.id} value={a.id}>
                    [{a.severity}] {a.title} ({a.hostname})
                  </option>
                ))}
              </select>
            </div>

            {selectedAlert ? (
              <div className="space-y-4 pt-2 border-t border-slate-900">
                <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/50 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-rose-950/30 text-rose-300">
                      {selectedAlert.severity} Severity Threat
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">Host: {selectedAlert.hostname}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-200">{selectedAlert.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-3">{selectedAlert.description}</p>
                </div>

                {/* Operations Actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    id="btn-ai-explain"
                    onClick={(event) => handleTriggerExplanation(event)}
                    disabled={loadingExplanation}
                    className="flex-1 min-w-[150px] px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold font-sans flex items-center justify-center gap-2"
                  >
                    {loadingExplanation ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Brain className="w-4 h-4" />}
                    Explain Threat Vector
                  </button>

                  <button
                    type="button"
                    id="btn-ai-remediate"
                    onClick={(event) => handleTriggerRemediation(event)}
                    disabled={loadingRemediation}
                    className="flex-1 min-w-[150px] px-4 py-2.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold font-sans flex items-center justify-center gap-2"
                  >
                    {loadingRemediation ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Recommend SOAR Steps
                  </button>
                </div>

                {/* Technical Output Panes */}
                <div className="space-y-3">
                  {selectedAlert.aiExplanation && (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider font-mono text-blue-400 font-bold">AegisAI Analytical Explanation:</span>
                      <div className="p-4 bg-slate-950/80 border border-blue-500/10 text-xs text-slate-300 rounded-xl leading-relaxed whitespace-pre-wrap">
                        {selectedAlert.aiExplanation}
                      </div>
                    </div>
                  )}

                  {selectedAlert.aiRemediation && (
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider font-mono text-purple-400 font-bold">Actionable Remediation Steps:</span>
                      <div className="p-4 bg-slate-950/80 border border-purple-500/10 text-xs text-slate-300 rounded-xl leading-relaxed whitespace-pre-wrap">
                        {selectedAlert.aiRemediation}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-10 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 text-xs font-sans">
                Select an alert from the dropdown queue to fetch deep agentic explanations and recommended playbooks instantly.
              </div>
            )}
          </div>
        </div>

        {/* Right Hand: Interactive SOC Analyst Chat */}
        <div className="lg:col-span-5 flex flex-col h-[520px]">
          <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl flex-1 flex flex-col justify-between overflow-hidden">
            <div>
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-purple-400 animate-pulse" />
                AegisAI Interactive Triage Chat
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Query active server threat feeds and search log indexes in human phrasing.</p>
            </div>

            {/* Conversational Screen */}
            <div className="flex-1 my-4 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              {chatHistory.map((m, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`p-3 max-w-[85%] rounded-xl text-xs leading-relaxed ${
                    m.sender === "user" 
                      ? "bg-indigo-600/30 border border-indigo-500/30 text-slate-100" 
                      : "bg-slate-900 border border-slate-800 text-slate-300"
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                    <span className="text-xs text-slate-500 font-mono">Consulting threat databases...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Suggestions Tags */}
            <div className="flex flex-wrap gap-1.5 pb-3">
              {suggestedPrompts.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  id={`btn-chat-suggest-${i}`}
                  onClick={() => handleSendChat(p)}
                  className="px-2 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800/60 text-[10px] text-slate-400 hover:text-slate-200 text-left"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Message Input Box */}
            <div className="flex gap-2">
              <input
                type="text"
                id="ai-chat-input"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleSendChat();
                  }
                }}
                placeholder="Ask about alerts, CVE recommendations, malware vectors..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                id="btn-chat-send"
                onClick={() => handleSendChat()}
                className="p-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
