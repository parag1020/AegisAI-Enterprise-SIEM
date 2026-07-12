/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import CyberBackground from "./components/CyberBackground";
import Navigation from "./components/Navigation";
import DashboardView from "./components/DashboardView";
import AlertCenterView from "./components/AlertCenterView";
import AIIncidentAnalysisView from "./components/AIIncidentAnalysisView";
import MitreAttackView from "./components/MitreAttackView";
import ThreatIntelView from "./components/ThreatIntelView";
import GlobalReconView from "./components/GlobalReconView";
import IocLookupView from "./components/IocLookupView";
import CaseManagementView from "./components/CaseManagementView";
import TimelineView from "./components/TimelineView";
import ReportsView from "./components/ReportsView";
import AnalyticsView from "./components/AnalyticsView";
import UserProfileView from "./components/UserProfileView";
import SettingsView from "./components/SettingsView";
import AboutView from "./components/AboutView";
import DocumentationView from "./components/DocumentationView";
import CyberBootWelcome from "./components/CyberBootWelcome";

import { 
  Alert, 
  Case, 
  ThreatIntel, 
  TimelineEvent, 
  SystemLog, 
  Report, 
  GeneralSettings, 
  UserSession,
  AlertStatus,
  AlertSeverity
} from "./types";
import { LocalBackendProvider } from "./contexts/LocalBackendContext";

import { Shield, Brain, Terminal, Key, Loader2, Sparkles, UserCheck } from "lucide-react";

export default function App() {
  const [bootCompleted, setBootCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Default logged in for smooth operation
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Core Datasets
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [threatIntel, setThreatIntel] = useState<ThreatIntel[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [settings, setSettings] = useState<GeneralSettings | null>(null);
  const [currentUser, setCurrentUser] = useState<UserSession | null>({
    id: "usr_1",
    username: "parag1020",
    fullName: "Parag Patel",
    role: "Senior SOC Lead",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    token: "mock-session-jwt"
  });

  // Highlight/Triage selections
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  // Ingestion metrics/feed loading state
  const [loadingFeeds, setLoadingFeeds] = useState(true);

  // Local Windows EDR Active Monitoring Mode
  const [localMode, setLocalMode] = useState(false);
  const [localHostInfo, setLocalHostInfo] = useState<any>(null);
  const [localTelemetry, setLocalTelemetry] = useState<any>(null);
  const [localAlerts, setLocalAlerts] = useState<any[]>([]);
  const [localLogs, setLocalLogs] = useState<any[]>([]);
  const [wsConnected, setWsConnected] = useState(false);

  // 1. Fetch initial dataset from backend APIs on startup
  const fetchAllData = async () => {
    try {
      // Check if local python backend is active on port 8000
      let isLocalActive = false;
      let localHostData = null;
      try {
        const localHealth = await fetch("http://localhost:8001/api/local/health");
        if (localHealth.ok) {
          localHostData = await localHealth.json();
          isLocalActive = true;
          setLocalMode(true);
          setLocalHostInfo(localHostData);
        } else {
          isLocalActive = false;
          setLocalMode(false);
          setLocalAlerts([]);
          setLocalLogs([]);
          setLocalTelemetry(null);
        }
      } catch (e) {
        isLocalActive = false;
        setLocalMode(false);
        setLocalAlerts([]);
        setLocalLogs([]);
        setLocalTelemetry(null);
      }

      const safeFetchJson = async (url: string, fallback: any) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return fallback;
          const contentType = res.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            return fallback;
          }
          return await res.json();
        } catch (e) {
          return fallback;
        }
      };

      let [alertsData, casesData, intelData, timelineData, reportsData, settingsData] = await Promise.all([
        safeFetchJson("/api/alerts", []),
        safeFetchJson("/api/cases", []),
        safeFetchJson("/api/threat-intel", []),
        safeFetchJson("/api/timeline", []),
        safeFetchJson("/api/reports", []),
        safeFetchJson("/api/settings", null)
      ]);

      // Merge real local alerts and events if the local Python daemon is active
      if (isLocalActive) {
        try {
          const [localTelemetryRes, localAlertsRes, localLogsRes] = await Promise.all([
            fetch("http://localhost:8001/api/local/telemetry"),
            fetch("http://localhost:8001/api/local/alerts"),
            fetch("http://localhost:8001/api/local/logs")
          ]);

          if (localTelemetryRes.ok) {
            const localTelemetryData = await localTelemetryRes.json();
            setLocalTelemetry(localTelemetryData);
          }

          if (localAlertsRes.ok && localLogsRes.ok) {
            const localAlertsData = await localAlertsRes.json();
            const localLogsData = await localLogsRes.json();

            setLocalAlerts(Array.isArray(localAlertsData) ? localAlertsData : []);
            setLocalLogs(Array.isArray(localLogsData) ? localLogsData : []);

            alertsData = [...localAlertsData, ...alertsData];

            const localTimelineEvents = localLogsData.map((l: any) => ({
              id: l.id,
              timestamp: l.timestamp,
              level: l.level,
              component: l.component,
              message: l.message,
              user: l.user,
              title: l.component || "Log",
              description: l.message || "",
              type: "status",
              caseId: "LIVE",
            }));
            timelineData = [...localTimelineEvents, ...timelineData];
          }
        } catch (err) {
          console.error("Failed to fetch local laptop telemetry/alerts/logs:", err);
        }
      }

      setAlerts(alertsData);
      setCases(casesData);
      setThreatIntel(intelData);
      setTimelineEvents(timelineData);
      setReports(reportsData);
      setSettings(settingsData);

      // Pre-select first items
      if (alertsData.length > 0 && !selectedAlert) {
        setSelectedAlert(alertsData[0]);
      }
      if (casesData.length > 0 && !selectedCase) {
        setSelectedCase(casesData[0]);
      }
    } catch (err) {
      console.error("Forensic data ingestion sync failure:", err);
    } finally {
      setLoadingFeeds(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    // Setup WebSocket connection to local backend when available
    let ws: WebSocket | null = null;
    const seenLogIds = new Set<string>();

    const startWS = () => {
      try {
        ws = new WebSocket("ws://localhost:8001/ws");
        ws.onopen = () => {
          console.log("[WS] connected to local backend");
          setWsConnected(true);
        };
        ws.onmessage = (ev) => {
          try {
            const payload = JSON.parse(ev.data as string);
            if (!payload || !payload.type) return;

            switch (payload.type) {
              case "log": {
                const l = payload.data;
                if (!l || !l.id) return;
                if (seenLogIds.has(l.id)) return;
                seenLogIds.add(l.id);
                const event = {
                  id: l.id,
                  title: l.component || "Log",
                  description: l.message || "",
                  timestamp: l.timestamp || new Date().toISOString(),
                  actor: l.user || "System",
                  type: "status",
                  caseId: "LIVE",
                } as any;
                setTimelineEvents(prev => [event, ...prev]);
                setLocalLogs(prev => [l, ...prev]);
                break;
              }
              case "alert": {
                const a = payload.data;
                if (!a || !a.id) return;
                setLocalAlerts(prev => {
                  const exists = prev.find(it => it.id === a.id);
                  if (exists) {
                    return prev.map(it => it.id === a.id ? { ...it, ...a } : it);
                  }
                  return [a, ...prev];
                });
                setAlerts(prev => {
                  const exists = prev.find(it => it.id === a.id);
                  if (exists) {
                    return prev.map(it => it.id === a.id ? { ...it, ...a } : it);
                  }
                  return [a, ...prev];
                });
                break;
              }
              case "telemetry": {
                const t = payload.data;
                if (t) {
                  setLocalTelemetry(t);
                  setLocalHostInfo(t);
                }
                break;
              }
              default:
                break;
            }
          } catch (e) {
            console.error("[WS] message parse error", e);
          }
        };
        ws.onclose = () => {
          console.warn("[WS] disconnected");
          setWsConnected(false);
          // fallback: try reconnect later
          setTimeout(() => startWS(), 3000);
        };
        ws.onerror = (err) => {
          console.error("[WS] error", err);
          ws?.close();
        };
      } catch (e) {
        console.error("[WS] failed to connect", e);
      }
    };

    startWS();

    return () => {
      try { ws && ws.close(); } catch (e) {}
    };
  }, []);

  // 2. Form/Action Operations & Handlers connecting frontend with backend APIs
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();
      if (response.ok && data.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        fetchAllData();
      } else {
        setAuthError(data.error || "Access Denied. Check telemetry clearance values.");
      }
    } catch (err) {
      setAuthError("Failed connecting to security auth subsystem.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  // --- Alert Operations ---
  const handleAddAlert = async (newAlert: Partial<Alert>) => {
    try {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAlert)
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAlert = async (id: string, updates: Partial<Alert>) => {
    try {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        // Optimistically update locally
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAlert = async (id: string) => {
    try {
      const response = await fetch(`/api/alerts/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setAlerts(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- Threat Intel Operations ---
  const handleAddThreatIntel = async (newIntel: Partial<ThreatIntel>) => {
    try {
      const response = await fetch("/api/threat-intel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newIntel)
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteThreatIntel = async (id: string) => {
    try {
      const response = await fetch(`/api/threat-intel/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setThreatIntel(prev => prev.filter(ti => ti.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- Case Management Operations ---
  const handleAddCase = async (newCase: Partial<Case>) => {
    try {
      const response = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCase)
      });
      if (response.ok) {
        const created = await response.json();
        setCases(prev => [created, ...prev]);
        setSelectedCase(created);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCase = async (id: string, updates: Partial<Case> & { actor?: string }) => {
    try {
      const response = await fetch(`/api/cases/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        const updated = await response.json();
        setCases(prev => prev.map(c => c.id === id ? updated : c));
        setSelectedCase(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (caseId: string, comment: { author: string; text: string }) => {
    try {
      const response = await fetch(`/api/cases/${caseId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(comment)
      });
      if (response.ok) {
        // Re-sync chronological timeline logs
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- Reports & Settings ---
  const handleAddReport = async (newReport: Partial<Report>) => {
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReport)
      });
      if (response.ok) {
        fetchAllData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettings = async (updates: Partial<GeneralSettings>) => {
    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        const updated = await response.json();
        setSettings(updated.settings || updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (userId: string, updates: { fullName: string; email: string; team: string; bio: string }) => {
    if (!currentUser) return;
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUser(updatedUser);
      } else {
        // Fallback local update if user auth table is transient
        setCurrentUser({
          ...currentUser,
          fullName: updates.fullName,
          email: updates.email,
          avatar: currentUser.avatar
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- Main View Dispatcher Router ---
  const renderViewContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView
            alerts={alerts}
            cases={cases}
            setActiveTab={setActiveTab}
            setSelectedAlert={setSelectedAlert}
            setSelectedCase={setSelectedCase}
          />
        );
      case "alerts":
        return (
          <AlertCenterView
            alerts={alerts}
            onAddAlert={handleAddAlert}
            onUpdateAlert={handleUpdateAlert}
            onDeleteAlert={handleDeleteAlert}
            setActiveTab={setActiveTab}
            setSelectedAlert={setSelectedAlert}
          />
        );
      case "ai-analysis":
        return (
          <AIIncidentAnalysisView
            alerts={alerts}
            selectedAlert={selectedAlert}
            setSelectedAlert={setSelectedAlert}
            onUpdateAlert={handleUpdateAlert}
          />
        );
      case "mitre":
        return <MitreAttackView alerts={alerts} />;
      case "threat-intel":
        return (
          <ThreatIntelView
            threatIntel={threatIntel}
            onAddThreatIntel={handleAddThreatIntel}
            onDeleteThreatIntel={handleDeleteThreatIntel}
          />
        );
      case "ioc-lookup":
        return <IocLookupView threatIntel={threatIntel} />;
      case "global-recon":
        return <GlobalReconView />;
      case "cases":
        return (
          <CaseManagementView
            cases={cases}
            selectedCase={selectedCase}
            setSelectedCase={setSelectedCase}
            onAddCase={handleAddCase}
            onUpdateCase={handleUpdateCase}
            onAddComment={handleAddComment}
          />
        );
      case "timeline":
        return <TimelineView cases={cases} timelineEvents={timelineEvents} />;
      case "reports":
        return <ReportsView reports={reports} onAddReport={handleAddReport} />;
      case "analytics":
        return <AnalyticsView />;
      case "profile":
        return (
          <UserProfileView
            currentUser={currentUser}
            onUpdateProfile={handleUpdateProfile}
          />
        );
      case "settings":
        if (!settings) return null;
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        );
      case "about":
        return <AboutView />;
      case "documentation":
        return <DocumentationView />;
      default:
        return (
          <DashboardView
            alerts={alerts}
            cases={cases}
            setActiveTab={setActiveTab}
            setSelectedAlert={setSelectedAlert}
            setSelectedCase={setSelectedCase}
          />
        );
    }
  };

  const localBackendContextValue = {
    localTelemetry,
    localAlerts,
    localLogs,
    localBackendAvailable: localMode,
    wsConnected,
  };

  return (
    <LocalBackendProvider value={localBackendContextValue}>
      <main className="min-h-screen relative overflow-hidden bg-[#050508] font-sans text-[#e2e8f0] select-none antialiased">
      {/* Dynamic particles animated cyber backcloth */}
      <CyberBackground />

      <AnimatePresence>
        {!bootCompleted && (
          <CyberBootWelcome
            onComplete={() => setBootCompleted(true)}
            operatorName="Parag Patel"
            operatorEmail="paragpateld1020@gmail.com"
          />
        )}
      </AnimatePresence>

      {!isAuthenticated ? (
        /* Futuristic Glassmorphism Cyber Login Screen */
        <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md p-8 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-2xl flex flex-col space-y-6">
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/10 border border-blue-500/20">
                <Shield className="w-6 h-6 animate-pulse" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">AEGISAI SECURITY ACCESS</h1>
              <p className="text-xs text-slate-400 font-mono">Secure Gateway & Core SIEM Console</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Operator ID Badge</label>
                <input
                  type="text"
                  id="login-username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. admin"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Cryptographic Key Pass</label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                  <input
                    type="password"
                    id="login-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter security passcode..."
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-slate-100 focus:outline-none"
                  />
                </div>
              </div>

              {authError && (
                <div className="p-3 bg-rose-950/30 border border-rose-500/20 text-rose-400 rounded-lg text-[11px] font-mono leading-relaxed">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                id="btn-login-submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" />
                    <span>Authorize Credentials</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-800/80 text-center">
              <span className="text-[10px] font-mono text-slate-500">Authorized Operator clearance: Parag Patel (admin/admin)</span>
            </div>
          </div>
        </div>
      ) : (
        /* Full-Stack enterprise interface once authenticated */
        <div className="flex h-screen overflow-hidden">
          {/* Professional Navigation Panel */}
          <Navigation
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            currentUser={currentUser}
            alertsCount={alerts.filter(a => a.status === AlertStatus.NEW).length}
            casesCount={cases.filter(c => c.status === "OPEN" || c.status === "INVESTIGATING").length}
            onLogout={handleLogout}
          />

          {/* Main workspace scroll panel with Elegant Dark styling */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto cyber-grid relative">
            {/* Top Header */}
            <header className="h-16 glass flex items-center justify-between px-8 z-10 shrink-0 border-b border-white/5">
              <div className="flex items-center gap-6">
                <div className="relative hidden md:block">
                  <input 
                    type="text" 
                    placeholder="Search entities, IPs, or CVEs..." 
                    className="bg-black/40 border border-white/10 rounded-full py-1.5 px-4 pl-10 text-xs w-80 focus:outline-none focus:border-indigo-500/50 text-[#e2e8f0]"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">System Status:</span>
                  <div className="status-pulse"></div>
                  <span className="text-emerald-400 font-mono">SECURE-OP</span>
                  {localMode && (
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] animate-pulse">
                      <span className="w-1 h-1 bg-emerald-400 rounded-full"></span>
                      <span>EDR AGENT: {localHostInfo?.hostname || "LOCAL LAPTOP"}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span>System: {settings ? settings.systemName : "AegisAI SIEM Core"}</span>
                </div>
                <div className="bg-indigo-600 px-4 py-1.5 rounded-full text-xs font-bold glow-blue text-white animate-pulse">LIVE FEED</div>
              </div>
            </header>

            {/* Inner Dashboard View wrapper */}
            <div className="p-6 md:p-8 flex-1">
              {loadingFeeds ? (
                <div className="h-full flex flex-col items-center justify-center py-20 space-y-3 font-mono text-slate-500">
                  <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                  <span>Loading Threat Feeds...</span>
                </div>
              ) : (
                renderViewContent()
              )}
            </div>

            {/* Bottom Status Bar from mockup */}
            <footer className="h-8 glass border-t border-white/5 px-6 flex items-center justify-between text-[10px] font-mono text-slate-500 shrink-0">
              <div className="flex gap-6">
                <span>NODE: US-EAST-1 (PROD)</span>
                <span className="text-indigo-400 font-semibold">LATENCY: 12ms</span>
                <span>DB: SQLite Active</span>
              </div>
              <div className="flex gap-6">
                <span>© 2026 AegisAI Framework</span>
                <span>User: p_patel@soc.internal</span>
              </div>
            </footer>
          </div>
        </div>
      )}
    </main>
    </LocalBackendProvider>
  );
}
