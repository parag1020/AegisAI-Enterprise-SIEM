/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useLocalBackend } from "../contexts/LocalBackendContext";
import { Alert, AlertSeverity, AlertStatus } from "../types";
import { Search, ShieldAlert, Plus, Trash2, Eye, Cpu, Filter } from "lucide-react";

interface AlertCenterViewProps {
  alerts: Alert[];
  onAddAlert: (newAlert: Partial<Alert>) => void;
  onUpdateAlert: (id: string, updates: Partial<Alert>) => void;
  onDeleteAlert: (id: string) => void;
  setActiveTab: (tab: string) => void;
  setSelectedAlert: (alert: Alert) => void;
}

export default function AlertCenterView(props: AlertCenterViewProps) {
  const { onAddAlert, onUpdateAlert, onDeleteAlert, setActiveTab, setSelectedAlert } = props;

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modal creation states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSeverity, setNewSeverity] = useState(AlertSeverity.HIGH);
  const [newSource, setNewSource] = useState("Suricata NIDS Core");
  const [newCategory, setNewCategory] = useState("Intrusion Attempt");
  const [newHost, setNewHost] = useState("");
  const [newIp, setNewIp] = useState("");
  const [newDesc, setNewDesc] = useState("");

  // Inspect Payload modal state
  const { localBackendAvailable, wsConnected } = useLocalBackend();
  const [inspectAlert, setInspectAlert] = useState<Alert | null>(null);
  const backendError = localBackendAvailable ? null : "Live backend unavailable";
  const loading = false;

  // Filter computations
  const filteredAlerts = props.alerts.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(search.toLowerCase()) ||
                          a.hostname.toLowerCase().includes(search.toLowerCase()) ||
                          a.ipAddress.includes(search);
    const matchesSeverity = severityFilter === "ALL" || a.severity === severityFilter;
    const matchesStatus = statusFilter === "ALL" || a.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newHost) return;

    onAddAlert({
      title: newTitle,
      severity: newSeverity,
      source: newSource,
      category: newCategory,
      hostname: newHost,
      ipAddress: newIp || "10.0.1.1",
      description: newDesc || "Manual ingestion alert triggered by analyst command console."
    });

    // Reset Form
    setNewTitle("");
    setNewHost("");
    setNewIp("");
    setNewDesc("");
    setShowAddModal(false);
  };

  const handleAnalyzeAlert = (alert: Alert) => {
    setSelectedAlert(alert);
    setActiveTab("ai-analysis");
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-blue-400" />
            Alert Center
          </h2>
          <p className="text-xs text-slate-400">
            Real-time SIEM alerts and ingested threat event logs.
          </p>
        </div>
        <button
          id="btn-trigger-add-alert"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Ingest Alert Manually
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl glass border border-white/5 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
          <input
            type="text"
            id="alert-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by threat, host, or source IP Address..."
            className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Severity */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            id="alert-severity-select"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">High & Above</option>
            <option value="MEDIUM">Medium Only</option>
            <option value="LOW">Low / Info</option>
          </select>
        </div>

        {/* Status */}
        <select
          id="alert-status-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-300 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="NEW">New</option>
          <option value="UNDER_INVESTIGATION">Investigating</option>
          <option value="RESOLVED">Resolved</option>
          <option value="DISMISSED">Dismissed</option>
        </select>
      </div>

      {/* Alerts Table */}
      <div className="rounded-2xl glass border border-white/5 shadow-xl overflow-hidden">
        {loading && (
          <div className="border-b border-slate-800/80 bg-blue-950/20 px-4 py-3 text-[11px] font-mono text-blue-300">
            Loading live alerts...
          </div>
        )}
        {!loading && backendError && (
          <div className="border-b border-slate-800/80 bg-amber-950/20 px-4 py-3 text-[11px] font-mono text-amber-300">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span>Live backend unavailable</span>
            </div>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/30 text-slate-400 font-mono text-[10px] uppercase tracking-wider border-b border-slate-800/80">
              <tr>
                <th className="py-3.5 px-4 w-28">Severity</th>
                <th className="py-3.5 px-4">Threat Ingestion</th>
                <th className="py-3.5 px-4 w-44">Target Asset</th>
                <th className="py-3.5 px-4 w-40">Triage Status</th>
                <th className="py-3.5 px-4 w-32">Timestamp</th>
                <th className="py-3.5 px-4 text-right">Operation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500 font-mono">
                    No matching SIEM alerts detected. Telemetry calm.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map((a) => {
                  const isCritical = a.severity === AlertSeverity.CRITICAL;
                  const isHigh = a.severity === AlertSeverity.HIGH;
                  const isMed = a.severity === AlertSeverity.MEDIUM;
                  
                  return (
                    <tr key={a.id} className="hover:bg-slate-900/15 transition-all">
                      <td className="py-4 px-4 font-mono">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold block text-center ${
                          isCritical 
                            ? "bg-rose-950/40 text-red-400 border border-rose-500/30" 
                            : isHigh 
                              ? "bg-amber-950/40 text-amber-400 border border-amber-500/30" 
                              : isMed 
                                ? "bg-blue-950/40 text-blue-400 border border-blue-500/30"
                                : "bg-slate-800/50 text-slate-400"
                        }`}>
                          {a.severity}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-200 text-sm">{a.title}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-mono">{a.source}</div>
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-300">
                        <div>{a.hostname}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{a.ipAddress}</div>
                      </td>
                      <td className="py-4 px-4">
                        <select
                          id={`select-status-${a.id}`}
                          value={a.status}
                          onChange={(e) => onUpdateAlert(a.id, { status: e.target.value as AlertStatus })}
                          className={`text-[11px] font-mono rounded border px-2.5 py-1 focus:outline-none ${
                            a.status === AlertStatus.NEW 
                              ? "bg-rose-950/20 text-rose-300 border-rose-800/30" 
                              : a.status === AlertStatus.UNDER_INVESTIGATION 
                                ? "bg-purple-950/20 text-purple-300 border-purple-800/30" 
                                : "bg-slate-900 text-slate-400 border-slate-800"
                          }`}
                        >
                          <option value="NEW">New</option>
                          <option value="UNDER_INVESTIGATION">Investigating</option>
                          <option value="RESOLVED">Resolved</option>
                          <option value="DISMISSED">Dismissed</option>
                        </select>
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-400">
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-4 px-4 text-right space-x-1.5 shrink-0 whitespace-nowrap">
                        <button
                          id={`btn-payload-view-${a.id}`}
                          onClick={() => setInspectAlert(a)}
                          title="View Raw Syslog Payload"
                          className="p-1.5 rounded bg-slate-900/60 hover:bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`btn-ai-triage-${a.id}`}
                          onClick={() => handleAnalyzeAlert(a)}
                          title="AegisAI Agentic Explanation"
                          className="px-2.5 py-1.5 rounded bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/30 text-blue-400 font-mono text-[10px] font-bold"
                        >
                          <Cpu className="w-3.5 h-3.5 inline mr-1" />
                          AI Triage
                        </button>
                        <button
                          id={`btn-alert-delete-${a.id}`}
                          onClick={() => onDeleteAlert(a.id)}
                          className="p-1.5 rounded bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 hover:text-rose-300 border border-rose-950/40"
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

      {/* Manual Ingestion Modal overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-100">Ingest Alert Payload</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold font-mono"
              >
                [Esc]
              </button>
            </div>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Threat Alert Title *</label>
                <input
                  type="text"
                  id="modal-alert-title"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Remote Admin Privilege Bypass Detected"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">Severity</label>
                  <select
                    id="modal-alert-severity"
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as AlertSeverity)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">Source Agent</label>
                  <input
                    type="text"
                    id="modal-alert-source"
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">Target Host *</label>
                  <input
                    type="text"
                    id="modal-alert-host"
                    required
                    value={newHost}
                    onChange={(e) => setNewHost(e.target.value)}
                    placeholder="e.g. AWS-K8S-PROD"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">IP Address</label>
                  <input
                    type="text"
                    id="modal-alert-ip"
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    placeholder="e.g. 10.0.1.20"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Incident Technical Details</label>
                <textarea
                  id="modal-alert-desc"
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Summarize syslog logs, executing scripts, or CVE vectors..."
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 resize-none focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="modal-alert-submit"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold"
                >
                  Confirm Ingestion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Raw Payload Modal */}
      {inspectAlert && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-mono font-bold text-slate-100">SIEM LOG AUDIT: {inspectAlert.id}</h3>
                <span className="text-[10px] text-slate-500 font-mono block">{inspectAlert.title}</span>
              </div>
              <button 
                onClick={() => setInspectAlert(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-semibold font-mono"
              >
                [Esc]
              </button>
            </div>

            <div className="flex-1 max-h-[300px] overflow-y-auto bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-emerald-400 scrollbar-thin scrollbar-thumb-slate-800">
              <pre>{inspectAlert.rawPayload ? inspectAlert.rawPayload : "N/A - Standard Syslog Entry."}</pre>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-800">
              <button
                onClick={() => setInspectAlert(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold font-sans"
              >
                Close Audit Payload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
