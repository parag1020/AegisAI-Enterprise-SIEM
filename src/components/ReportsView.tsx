/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { useLocalBackend } from "../contexts/LocalBackendContext";
import { Report } from "../types";
import { FileText, Plus, Download, Printer, Award } from "lucide-react";

interface ReportsViewProps {
  reports?: Report[];
  onAddReport: (newReport: Partial<Report>) => void;
}

type ReportType = "Executive" | "Technical" | "Incident" | "Compliance";

function buildLiveReport(
  id: string,
  title: string,
  type: ReportType,
  summary: string,
  riskScore: number,
  generatedBy: string,
  executiveSummary: string,
  technicalAnalysis: string,
  affectedAssets: string,
  recommendations: string,
  conclusion: string,
): Report {
  return {
    id,
    title,
    type,
    generatedAt: new Date().toISOString(),
    generatedBy,
    status: "Completed",
    format: "PDF",
    summary,
    sections: {
      executiveSummary,
      technicalAnalysis,
      affectedAssets,
      riskScore,
      timeline: "Live telemetry, alerts, and logs were collected automatically.",
      mitreMapping: "T1059, T1190, T1562",
      indicatorsOfCompromise: "Auto-derived from live backend signals",
      recommendations,
      conclusion,
    },
  };
}

export default function ReportsView({ reports: _reports, onAddReport }: ReportsViewProps) {
  const { localBackendAvailable, localTelemetry, localAlerts, localLogs } = useLocalBackend();
  const [reports, setReports] = useState<Report[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(!localBackendAvailable);
  const [backendError, setBackendError] = useState<string | null>(localBackendAvailable ? null : "Live backend unavailable");

  const [title, setTitle] = useState("");
  const [type, setType] = useState<ReportType>("Incident");
  const [execSummary, setExecSummary] = useState("");
  const [techAnalysis, setTechAnalysis] = useState("");
  const [assets, setAssets] = useState("");
  const [score, setScore] = useState(75);
  const [recs, setRecs] = useState("");

  useEffect(() => {
    if (!localBackendAvailable) {
      setBackendError("Live backend unavailable");
      setReports([]);
      setLoading(false);
      return;
    }

    setBackendError(null);
    setLoading(false);

    const telemetry = localTelemetry || {};
    const alerts = Array.isArray(localAlerts) ? localAlerts : [];
    const logs = Array.isArray(localLogs) ? localLogs : [];
    const criticalCount = alerts.filter((alert) => alert.severity === "HIGH" || alert.severity === "CRITICAL").length;
    const riskScore = Math.min(100, Math.max(20, 55 + alerts.length * 4 + criticalCount * 3 + Math.round((telemetry.cpuUsage ?? 0) / 5)));
    const host = telemetry.hostname || "LOCALHOST";
    const executiveSummary = `${alerts.length} active alerts and ${logs.length} live log events are currently being monitored on ${host}.`;
    const technicalAnalysis = `Telemetry shows CPU ${telemetry.cpuUsage ?? 0}%, RAM ${telemetry.ramUsage ?? 0}%, and disk usage ${telemetry.diskUsage ?? 0}%.`;
    const affectedAssets = alerts.slice(0, 3).map((alert) => alert.title || "Unresolved signal").join(", ");
    const recommendations = "Maintain containment, verify endpoint coverage, and review the latest incident telemetry for follow-up actions.";
    const conclusion = "The present posture remains under active observation with live backend instrumentation.";

    const nextReports: Report[] = [
      buildLiveReport(
        `live-exec-${Date.now()}`,
        `Live Executive Summary - ${host}`,
        "Executive",
        `${alerts.length} active alerts and ${logs.length} live log entries indicate a ${criticalCount > 0 ? "high-priority" : "stable"} monitoring posture.`,
        riskScore,
        "Live Backend",
        executiveSummary,
        technicalAnalysis,
        affectedAssets || host,
        recommendations,
        conclusion,
      ),
      buildLiveReport(
        `live-tech-${Date.now() + 1}`,
        `Live Technical Audit - ${host}`,
        "Technical",
        `The current telemetry stream shows ${criticalCount} critical signals with ${logs.length} captured system events.`,
        Math.min(100, riskScore + 4),
        "Live Backend",
        executiveSummary,
        technicalAnalysis,
        affectedAssets || host,
        recommendations,
        conclusion,
      ),
      buildLiveReport(
        `live-incident-${Date.now() + 2}`,
        `Live Incident Response Brief - ${host}`,
        "Incident",
        `${criticalCount} critical alerts require immediate analyst review while ${logs.length} backend events remain under observation.`,
        Math.min(100, riskScore + 8),
        "Live Backend",
        executiveSummary,
        technicalAnalysis,
        affectedAssets || host,
        recommendations,
        conclusion,
      ),
    ];

    setReports(nextReports);
  }, [localBackendAvailable, localTelemetry, localAlerts, localLogs]);

  const handleCreateReport = async (event?: React.MouseEvent<HTMLButtonElement>) => {
    event?.preventDefault();
    if (!title.trim()) return;

    const newReport: Partial<Report> = {
      title: title.trim(),
      type,
      summary: execSummary.substring(0, 150) + "...",
      sections: {
        executiveSummary: execSummary,
        technicalAnalysis: techAnalysis,
        affectedAssets: assets,
        riskScore: Number(score),
        timeline: "Discovered live indicators. Auto-containment processed.",
        mitreMapping: "T1190, T1059",
        indicatorsOfCompromise: "185.190.140.22",
        recommendations: recs,
        conclusion: "AegisAI threat audit report processed with regulatory guidelines.",
      },
    };

    await Promise.resolve(onAddReport(newReport));

    setTitle("");
    setExecSummary("");
    setTechAnalysis("");
    setAssets("");
    setRecs("");
    setShowForm(false);
  };

  const handleDownloadReport = async (report: Report, format: "csv" | "html") => {
    try {
      const response = await fetch(`/api/reports/${report.id}/download-${format}`);
      if (!response.ok) {
        throw new Error(`Download failed for ${format}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = format === "csv"
        ? `aegis_audit_${report.id}.csv`
        : `aegis_incident_audit_${report.id}.html`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Report download failed", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-400" />
            Audit Reports Center
          </h2>
          <p className="text-xs text-slate-400">
            Compile professional, regulatory-compliant cybersecurity incident reports, executive audits, and technical logs.
          </p>
        </div>
        <button
          type="button"
          id="btn-report-form-toggle"
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          {showForm ? "Close Form" : "Generate Audit Report"}
        </button>
      </div>

      {/* Compile Report Form Overlay */}
      {showForm && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleCreateReport();
          }}
          className="p-5 rounded-2xl glass border border-white/5 shadow-xl space-y-4 max-w-3xl"
        >
          <h3 className="text-sm font-bold text-slate-200">Compile Professional Audit Report</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 font-mono block mb-1">Report Document Title *</label>
              <input
                type="text"
                id="report-title-input"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Incident Response Forensic Audit - Production Ransomware Block"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Auditing Category</label>
              <select
                id="report-type-select"
                value={type}
                onChange={(e) => setType(e.target.value as ReportType)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="Incident">Incident Response Audit</option>
                <option value="Executive">Executive Security Briefing</option>
                <option value="Technical">Technical Threat Hunt Log</option>
                <option value="Compliance">Regulatory Compliance Report</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 font-mono block mb-1">Scope of Affected Corporate Assets</label>
              <input
                type="text"
                id="report-assets-input"
                value={assets}
                onChange={(e) => setAssets(e.target.value)}
                placeholder="e.g. Host SQL-PROD-01 (10.0.12.45), Active Directory Cluster"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Calculated Risk Score (0-100): {score}</label>
              <input
                type="range"
                id="report-risk-range"
                min="1"
                max="100"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 mt-3"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Executive Summary *</label>
              <textarea
                id="report-exec-summary"
                rows={3}
                required
                value={execSummary}
                onChange={(e) => setExecSummary(e.target.value)}
                placeholder="High-level business-impact summary explaining containment success, downtime risks..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 resize-none focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Technical Incident Deep Dive & Forensic Analysis</label>
              <textarea
                id="report-tech-dive"
                rows={3}
                value={techAnalysis}
                onChange={(e) => setTechAnalysis(e.target.value)}
                placeholder="Dissect execution threads, volume shadow deletions, command payloads..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 resize-none focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">CISO Advisory & Long-term Recommendations</label>
              <textarea
                id="report-recs"
                rows={3}
                value={recs}
                onChange={(e) => setRecs(e.target.value)}
                placeholder="Mandate multi-factor authentication, apply Windows kernel patches, isolate subnets..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 resize-none focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              id="report-submit-btn"
              onClick={(event) => void handleCreateReport(event)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Compile Report Dossier
            </button>
          </div>
        </form>
      )}

      {/* Reports Card Grid */}
      {loading && reports.length === 0 ? (
        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl text-center text-slate-500 font-mono text-xs">
          Loading Reports...
        </div>
      ) : backendError && reports.length === 0 ? (
        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl text-center text-slate-500 font-mono text-xs">
          Live backend unavailable
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((r) => (
            <div
              key={r.id}
              className="p-6 rounded-2xl glass border border-white/5 shadow-xl flex flex-col justify-between space-y-4"
            >
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950/30 text-blue-300 border border-blue-500/20 uppercase">
                  {r.type} Audit
                </span>
                <span className="text-[10px] font-mono text-slate-500">Document ID: {r.id}</span>
              </div>

              <h3 className="text-base font-bold text-slate-100">{r.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{r.summary}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/30 border border-slate-800/50 flex justify-between items-center text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-purple-400" />
                <span className="text-slate-300">Enterprise Risk Index:</span>
              </div>
              <span className={`font-bold ${r.sections.riskScore >= 75 ? "text-rose-400" : "text-blue-400"}`}>
                {r.sections.riskScore}/100
              </span>
            </div>

            <div className="pt-3 border-t border-slate-900 flex justify-between items-center flex-wrap gap-2">
              <div className="text-[10px] font-mono text-slate-500">
                Generated By: <span className="text-slate-300">{r.generatedBy}</span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  id={`btn-csv-${r.id}`}
                  onClick={() => void handleDownloadReport(r, "csv")}
                  className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800/60 text-[10px] font-mono font-bold text-slate-300 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV Export
                </button>
                <button
                  type="button"
                  id={`btn-pdf-${r.id}`}
                  onClick={() => void handleDownloadReport(r, "html")}
                  className="px-2.5 py-1.5 rounded bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/30 text-[10px] font-mono font-bold text-blue-400 flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print PDF
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      )}
    </div>
  );
}
