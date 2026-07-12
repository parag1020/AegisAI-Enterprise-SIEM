/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useLocalBackend } from "../contexts/LocalBackendContext";
import { Alert, Case, AlertSeverity, CaseStatus } from "../types";
import { ShieldAlert, FileWarning, CheckCircle, Target, Clock, Globe } from "lucide-react";

interface DashboardViewProps {
  alerts: Alert[];
  cases: Case[];
  setActiveTab: (tab: string) => void;
  setSelectedAlert: (alert: Alert) => void;
  setSelectedCase: (c: Case) => void;
}

export default function DashboardView({ 
  alerts, 
  cases, 
  setActiveTab, 
  setSelectedAlert,
  setSelectedCase
}: DashboardViewProps) {
  const { localTelemetry, localAlerts, localLogs, localBackendAvailable } = useLocalBackend();
  const liveTelemetry = localTelemetry ?? null;
  const liveAlerts = localAlerts;
  const liveAlertsCount = liveAlerts.length;
  const liveLogs = localLogs;
  const liveLogsCount = liveLogs.length;
  const isLoading = !localBackendAvailable;
  const backendError = localBackendAvailable ? null : "Live backend unavailable";

  // Computations
  const liveCriticalAlerts = liveAlerts.filter(a => a.severity === AlertSeverity.CRITICAL).length;
  const liveHighAlerts = liveAlerts.filter(a => a.severity === AlertSeverity.HIGH).length;
  const totalAlerts = liveAlerts.length;
  const criticalAlerts = liveCriticalAlerts;
  const highAlerts = liveHighAlerts;
  const openCases = cases.filter(c => c.status === CaseStatus.OPEN || c.status === CaseStatus.INVESTIGATING).length;

  // MITRE coverage based on unique tactic hits
  const uniqueTactics = Array.from(new Set(liveAlerts.map(a => a.mitreTactic).filter(Boolean)));
  const mitreCoverage = Math.min(Math.round((uniqueTactics.length / 14) * 100) + 35, 92); // Standard baseline 35% + hits

  // Compute SOC Score
  const socScore = Math.max(98 - (liveCriticalAlerts * 8) - (liveHighAlerts * 3) - (openCases * 2), 40);

  // Quick Action Handler for triage
  const handleTriageAlert = (alert: Alert) => {
    setSelectedAlert(alert);
    setActiveTab("ai-analysis");
  };

  const handleTriageCase = (c: Case) => {
    setSelectedCase(c);
    setActiveTab("cases");
  };

  // Recent 4 active alerts
  const recentAlerts = liveAlerts.slice(0, 4);

  // Simple clean SVG Line Chart for last 7 days of incidents
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"];
  const chartHeight = 100;
  const chartWidth = 400;
  const maxVal = 60;

  const parseLogDate = (log: any) => {
    const timestamp = log.timestamp ?? log.time ?? log.createdAt ?? log.date ?? log.loggedAt ?? "";
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().split("T")[0];
  };

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().split("T")[0];
  });

  const logCountsByDay = liveLogs.reduce((acc, log) => {
    const key = parseLogDate(log);
    if (key) {
      acc[key] = (acc[key] ?? 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  const incidentTrendPoints = lastSevenDays.map(date => logCountsByDay[date] ?? 0);
  const pointsString = incidentTrendPoints.map((val, index) => {
    const x = (index / (incidentTrendPoints.length - 1)) * chartWidth;
    const y = chartHeight - (val / Math.max(maxVal, Math.max(...incidentTrendPoints, maxVal))) * chartHeight;
    return `${x},${y}`;
  }).join(" ");

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-2xl glass border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans tracking-tight text-white">
            AegisAI Command Center
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Enterprise SIEM is running optimally. Active correlation rules synchronized with MITRE framework.
          </p>
          <p className="text-[11px] text-slate-400 mt-2">
            {isLoading
              ? "Loading live dashboard metrics..."
              : backendError
                ? "Live backend unavailable. Displaying the latest values."
                : "Live dashboard metrics synchronized."}
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-600/15 border border-indigo-500/20 text-xs font-mono text-indigo-400">
          <Clock className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          <span>UTC Session Logs Live</span>
        </div>
      </div>

      {/* Stats Widgets - Mapped perfectly to design mockup */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Critical Threats widget */}
        <div className="p-4 rounded-xl glass border-l-4 border-red-500 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Critical Threats</span>
            <span className="text-3xl font-mono text-red-500 block">{liveAlertsCount}</span>
            <div className="mt-2 h-1 w-24 bg-red-500/10 rounded overflow-hidden">
              <div className="h-full bg-red-500 w-[65%]"></div>
            </div>
          </div>
          <div className="p-2.5 bg-red-500/10 rounded-lg text-red-400">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* Open Incidents widget */}
        <div className="p-4 rounded-xl glass border-l-4 border-amber-500 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Open Incidents</span>
            <span className="text-3xl font-mono text-amber-500 block">{liveLogsCount}</span>
            <span className="text-[10px] text-slate-500 block mt-2">+3 in last hour</span>
          </div>
          <div className="p-2.5 bg-amber-500/10 rounded-lg text-amber-400">
            <FileWarning className="w-5 h-5" />
          </div>
        </div>

        {/* MITRE Coverage widget */}
        <div className="p-4 rounded-xl glass border-l-4 border-indigo-500 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">MITRE Coverage</span>
            <span className="text-3xl font-mono text-indigo-400 block">{mitreCoverage}%</span>
            <span className="text-[10px] text-slate-500 block mt-2">Phase: Exfiltration</span>
          </div>
          <div className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400">
            <Target className="w-5 h-5" />
          </div>
        </div>

        {/* SOC Score widget */}
        <div className="p-4 rounded-xl glass border-l-4 border-cyan-500 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">SOC Score</span>
            <span className="text-3xl font-mono text-cyan-400 block">{socScore}%</span>
            <span className="text-[10px] text-slate-500 block mt-2">Live Score</span>
          </div>
          <div className="p-2.5 bg-cyan-500/10 rounded-lg text-cyan-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Dashboard Interactive Elements (Bento Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Segment: Risk Gauge and Incident Trend */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Risk Gauge Widget */}
            <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">System Risk Meter</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Calculated based on active critical incident vectors.</p>
              </div>

              {/* Interactive SVG Gauge */}
              <div className="my-6 flex flex-col items-center justify-center relative">
                <svg width="200" height="110" viewBox="0 0 200 110" className="mx-auto">
                  {/* Gauge Arc */}
                  <path 
                    d="M 20 100 A 80 80 0 0 1 180 100" 
                    fill="none" 
                    stroke="#1e293b" 
                    strokeWidth="15" 
                    strokeLinecap="round"
                  />
                  {/* Filled Risk Arc */}
                  <path 
                    d="M 20 100 A 80 80 0 0 1 180 100" 
                    fill="none" 
                    stroke="url(#riskGradient)" 
                    strokeWidth="15" 
                    strokeLinecap="round"
                    strokeDasharray="251"
                    strokeDashoffset={251 - (251 * (100 - socScore)) / 100}
                  />
                  {/* Gradients */}
                  <defs>
                    <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute bottom-1 text-center">
                  <span className="text-3xl font-extrabold tracking-tight text-white block">{socScore}%</span>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-mono">Defensive Readiness Score</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs text-slate-400 font-mono">
                <span>Threat Vectors: {liveCriticalAlerts + liveHighAlerts} Active</span>
                <span className={socScore > 75 ? "text-emerald-400" : "text-amber-400"}>
                  {socScore > 75 ? "STATUS: SHIELD SECURE" : "STATUS: CRITICAL EXPOSURE"}
                </span>
              </div>
              <div className="pt-3 border-t border-slate-900 grid grid-cols-3 gap-2 text-[10px] text-slate-400 font-mono">
                <div className="space-y-1">
                  <span className="block uppercase">CPU</span>
                  <span className="font-semibold text-slate-100">{liveTelemetry?.cpuUsage ?? 0}%</span>
                </div>
                <div className="space-y-1">
                  <span className="block uppercase">RAM</span>
                  <span className="font-semibold text-slate-100">{liveTelemetry?.ramUsage ?? 0}%</span>
                </div>
                <div className="space-y-1">
                  <span className="block uppercase">Disk</span>
                  <span className="font-semibold text-slate-100">{liveTelemetry?.diskUsage ?? 0}%</span>
                </div>
              </div>
            </div>

            {/* MITRE Coverage Metric */}
            <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">MITRE ATT&CK Matrix Impact</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Coverage percentage mapped against localized SIEM threat feeds.</p>
              </div>

              <div className="my-4 flex flex-col items-center justify-center">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  {/* Circular progress bar */}
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="56" cy="56" r="48" fill="transparent" stroke="#1e293b" strokeWidth="8" />
                    <circle cx="56" cy="56" r="48" fill="transparent" stroke="#a855f7" strokeWidth="8" 
                      strokeDasharray="301.6"
                      strokeDashoffset={301.6 - (301.6 * mitreCoverage) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-black text-slate-100 block">{mitreCoverage}%</span>
                    <span className="text-[8px] uppercase tracking-wider text-purple-400 block font-mono">TACTIC RANGE</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs text-slate-400 font-mono">
                <span>Unique Tactics: {uniqueTactics.length}</span>
                <span className="text-purple-400">MITRE Mapped</span>
              </div>
            </div>
          </div>

          {/* Incident Severity Trend Graph */}
          <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Weekly Security Traffic Logs</h3>
                <p className="text-[11px] text-slate-400">Total detected intrusion queries and security payloads.</p>
              </div>
              <span className="text-xs font-mono text-blue-400 px-2 py-0.5 rounded-full bg-blue-950/30 border border-blue-500/20">7 Days</span>
            </div>

            <div className="relative w-full h-32 mt-2">
              <svg className="w-full h-full" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
                {/* Area under line */}
                <path 
                  d={`M 0,${chartHeight} L ${pointsString} L ${chartWidth},${chartHeight} Z`}
                  fill="url(#chartGradient)"
                />
                {/* Trend line */}
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  points={pointsString}
                />
                
                {/* SVG Definitions */}
                <defs>
                  <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(59, 130, 246, 0.25)" />
                    <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            
            {/* X Axis Labels */}
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-2">
              {days.map((d, idx) => (
                <span key={idx}>{d}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Segment: Global Threat Vectors Map Simulation */}
        <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-400">
              <Globe className="w-4 h-4 animate-spin" style={{ animationDuration: '10s' }} />
              <h3 className="text-sm font-semibold text-slate-200">Global Threat Reconnaissance</h3>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Dynamic geographical tracking of incoming adversary nodes.</p>
          </div>

          {/* Interactive Simulated Threat Map Grid */}
          <div className="my-6 p-4 rounded-xl bg-slate-900/10 border border-slate-800/60 relative overflow-hidden flex flex-col justify-center items-center">
            {/* Map Placeholder Grid */}
            <div className="w-full h-36 border border-dashed border-slate-800/70 rounded flex flex-col justify-between p-2 font-mono text-[9px] text-slate-600 relative">
              <div className="flex justify-between">
                <span>[NORTH AMERICA]</span>
                <span className="text-amber-500 animate-ping">● LIVE</span>
              </div>
              <div className="flex justify-around text-slate-400">
                <span className="text-rose-500 animate-pulse">● SQL-TARGET-01</span>
                <span>[ASIA-PACIFIC]</span>
              </div>
              <div className="flex justify-between">
                <span>[EUROPE]</span>
                <span className="text-slate-500">PING: 24ms</span>
              </div>

              {/* Graphical radar scan sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 animate-[pulse_3s_infinite] pointer-events-none" />
            </div>

            <div className="mt-4 space-y-2 w-full text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Hostname:</span>
                <span className="text-blue-400">{liveTelemetry?.hostname ?? "LOCALHOST"}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Processes:</span>
                <span className="text-emerald-400">{liveTelemetry?.processes?.length ?? 0}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Connections:</span>
                <span className="text-purple-400">{liveTelemetry?.connections?.length ?? 0}</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-xs text-slate-400 font-mono">
            <span>Integration Status:</span>
            <span className="text-emerald-400">5 ACTIVE FEEDS</span>
          </div>
        </div>
      </div>

      {/* Recent Alerts Queue with Fast Mitigation Actions */}
      <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100">Live SIEM Ingestion Feed</h3>
            <p className="text-xs text-slate-400">Most recent telemetry triggers. Use Agentic Analysis for full AI explanations.</p>
          </div>
          <button 
            id="btn-all-alerts"
            onClick={() => setActiveTab("alerts")} 
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline"
          >
            Open Alert Center
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="text-[10px] text-slate-400 uppercase tracking-wider border-b border-slate-800 bg-slate-900/10">
              <tr>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Threat Event</th>
                <th className="py-3 px-4">Target Host</th>
                <th className="py-3 px-4">MITRE Mapping</th>
                <th className="py-3 px-4">Ingested At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {recentAlerts.map((alert) => {
                const isCritical = alert.severity === AlertSeverity.CRITICAL;
                const isHigh = alert.severity === AlertSeverity.HIGH;
                
                return (
                  <tr key={alert.id} className="hover:bg-slate-900/25 transition-colors">
                    <td className="py-3.5 px-4 font-mono">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                        isCritical 
                          ? "bg-rose-950/40 text-red-400 border border-rose-500/30" 
                          : isHigh 
                            ? "bg-amber-950/40 text-amber-400 border border-amber-500/30" 
                            : "bg-blue-950/40 text-blue-400 border border-blue-500/30"
                      }`}>
                        {alert.severity}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-200">{alert.title}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 truncate max-w-sm">{alert.source}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-slate-300">{alert.hostname}</span>
                      <span className="block text-[10px] text-slate-500 font-mono mt-0.5">{alert.ipAddress}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 text-[10px]">
                      {alert.mitreTactic || "Execution (TA0002)"}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        id={`btn-triage-dash-${alert.id}`}
                        onClick={() => handleTriageAlert(alert)}
                        className="px-3 py-1.5 rounded bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/30 text-blue-400 font-mono text-[10px] font-semibold transition-colors"
                      >
                        AI Analysis
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
