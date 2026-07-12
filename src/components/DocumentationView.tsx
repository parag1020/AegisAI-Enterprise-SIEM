/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book, ShieldAlert, GitCommit, FileCode, Workflow, ChevronRight, Terminal, Download, Cpu } from "lucide-react";

export default function DocumentationView() {
  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Book className="w-6 h-6 text-blue-400" />
          SOC Analyst Handbook
        </h2>
        <p className="text-xs text-slate-400">
          Professional architecture schemas, system flowcharts, SIEM rulesets, and incident response procedures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: System Architecture & Flowcharts */}
        <div className="lg:col-span-7 space-y-6">
          {/* Architecture Diagram */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-800/80 backdrop-blur-sm shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <Workflow className="w-4.5 h-4.5 text-blue-400" />
              AegisAI Cloud Architecture Schema
            </h3>

            {/* Handcrafted Interactive SVG Architecture Diagram */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-900 flex justify-center items-center">
              <svg viewBox="0 0 540 200" className="w-full h-auto">
                {/* Nodes definitions */}
                {/* Raw Telemetry */}
                <rect x="10" y="70" width="100" height="45" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                <text x="60" y="92" fill="#e2e8f0" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">SIEM INGESTION</text>
                <text x="60" y="104" fill="#64748b" fontSize="8" fontFamily="monospace" textAnchor="middle">Syslog Feed</text>

                {/* Arrow */}
                <line x1="110" y1="92" x2="160" y2="92" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" />
                <polygon points="160,92 154,88 154,96" fill="#3b82f6" />

                {/* Core Engine */}
                <rect x="160" y="55" width="140" height="75" rx="8" fill="#1e1b4b" stroke="#3730a3" strokeWidth="2" />
                <text x="230" y="80" fill="#c084fc" fontSize="10" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">AEGIS ENGINE</text>
                <text x="230" y="95" fill="#e2e8f0" fontSize="8" fontFamily="monospace" textAnchor="middle">Ruleset Evaluator</text>
                <text x="230" y="110" fill="#a5b4fc" fontSize="8" fontFamily="monospace" textAnchor="middle">Gemini LLM Triage</text>

                {/* Two outgoing branches */}
                <path d="M 300 80 L 330 80 L 330 45 L 360 45" fill="none" stroke="#a855f7" strokeWidth="1.5" />
                <polygon points="360,45 354,41 354,49" fill="#a855f7" />

                <path d="M 300 110 L 330 110 L 330 145 L 360 145" fill="none" stroke="#22c55e" strokeWidth="1.5" />
                <polygon points="360,145 354,141 354,149" fill="#22c55e" />

                {/* Branch 1: Analyst UI */}
                <rect x="360" y="20" width="140" height="45" rx="6" fill="#180020" stroke="#880050" strokeWidth="1.5" />
                <text x="430" y="42" fill="#f472b6" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">SOC DASHBOARD</text>
                <text x="430" y="54" fill="#a21caf" fontSize="8" fontFamily="monospace" textAnchor="middle">Visual Mitigation</text>

                {/* Branch 2: Playbook SOAR */}
                <rect x="360" y="120" width="140" height="45" rx="6" fill="#062010" stroke="#108030" strokeWidth="1.5" />
                <text x="430" y="142" fill="#4ade80" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">SOAR RUNBOOKS</text>
                <text x="430" y="154" fill="#15803d" fontSize="8" fontFamily="monospace" textAnchor="middle">Quarantine / Contain</text>
              </svg>
            </div>
          </div>

          {/* Core Response Flowchart */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-800/80 backdrop-blur-sm shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <Workflow className="w-4.5 h-4.5 text-purple-400" />
              Incident Response Workflow Chart
            </h3>

            {/* Handcrafted Flowchart SVG */}
            <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-900 flex justify-center items-center">
              <svg viewBox="0 0 540 220" className="w-full h-auto">
                {/* 1. Detection */}
                <circle cx="60" cy="110" r="35" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
                <text x="60" y="113" fill="#3b82f6" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">DETECTION</text>

                <line x1="95" y1="110" x2="140" y2="110" stroke="#475569" strokeWidth="1.5" />
                <polygon points="140,110 134,106 134,114" fill="#475569" />

                {/* 2. Analysis */}
                <rect x="140" y="85" width="90" height="50" rx="4" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
                <text x="185" y="110" fill="#a5b4fc" fontSize="9" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">ANALYSIS</text>
                <text x="185" y="122" fill="#818cf8" fontSize="7" fontFamily="monospace" textAnchor="middle">Gemini Triage</text>

                <line x1="230" y1="110" x2="275" y2="110" stroke="#475569" strokeWidth="1.5" />
                <polygon points="275,110 269,106 269,114" fill="#475569" />

                {/* 3. Containment */}
                <rect x="275" y="85" width="100" height="50" rx="4" fill="#022c22" stroke="#10b981" strokeWidth="2" />
                <text x="325" y="110" fill="#6ee7b7" fontSize="9" fontFamily="sans-serif" textAnchor="middle" fontWeight="bold">CONTAINMENT</text>
                <text x="325" y="122" fill="#34d399" fontSize="7" fontFamily="monospace" textAnchor="middle">Isolate Assets</text>

                <line x1="375" y1="110" x2="420" y2="110" stroke="#475569" strokeWidth="1.5" />
                <polygon points="420,110 414,106 414,114" fill="#475569" />

                {/* 4. Eradication */}
                <circle cx="455" cy="110" r="35" fill="#18000f" stroke="#ec4899" strokeWidth="2" />
                <text x="455" y="113" fill="#f472b6" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">RESOLVED</text>
              </svg>
            </div>
          </div>
        </div>

        {/* Right Side: Compliance & Handbook sections */}
        <div className="lg:col-span-5 space-y-6">
          {/* Rules and Procedures */}
          <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-800/80 backdrop-blur-sm shadow-xl space-y-6">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2">Incident Response Mandates</h3>

            <div className="space-y-4">
              {/* Sec 1 */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-blue-950 border border-blue-500/30 text-blue-400 flex items-center justify-center font-mono text-[10px]">1</span>
                  <span>Initial Threat Triage Phase</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans pl-7">
                  Upon syslog arrival, evaluate threat severity instantly. If severity matches CRITICAL or HIGH, dispatch automated quarantine rules or elevate to active case boards.
                </p>
              </div>

              {/* Sec 2 */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-purple-950 border border-purple-500/30 text-purple-400 flex items-center justify-center font-mono text-[10px]">2</span>
                  <span>Forensic Investigation Plan</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans pl-7">
                  Consult Gemini AI recommendations and audit log traces chronological indicators. Map malicious activities against MITRE ATT&CK Matrix codes.
                </p>
              </div>

              {/* Sec 3 */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-pink-950 border border-pink-500/30 text-pink-400 flex items-center justify-center font-mono text-[10px]">3</span>
                  <span>SOAR Quarantine Protocol</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans pl-7">
                  Disable compromised IAM security roles immediately. Force key rotation operations across AWS databases, and schedule full memory dumps on affected VM hypervisors.
                </p>
              </div>
            </div>
          </div>

          {/* Windows EDR Telemetry Agent Installation Card */}
          <div className="p-6 rounded-2xl glass border border-purple-500/20 shadow-xl space-y-4 bg-purple-950/5">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <Cpu className="w-4.5 h-4.5 text-purple-400" />
              Windows Local SIEM Monitoring Platform
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Deploy AegisAI as a secure, real-time background monitor directly on your physical Windows laptop. Collect deep EDR metrics, process trees, active network sockets, and file integrity logs.
            </p>

            <div className="space-y-3 pt-1">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Step 1: Install Dependencies & Setup Env</span>
                <p className="text-[10px] text-slate-400 font-sans">
                  Extract the AegisAI ZIP, open CMD/PowerShell in the directory, and execute:
                </p>
                <code className="text-[10px] text-purple-400 font-mono block p-2 bg-slate-900 rounded border border-slate-800">
                  install.bat
                </code>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Step 2: Start EDR Service & Web Console</span>
                <p className="text-[10px] text-slate-400 font-sans">
                  Boot both the FastAPI EDR Python background daemon and the React Vite server simultaneously:
                </p>
                <code className="text-[10px] text-emerald-400 font-mono block p-2 bg-slate-900 rounded border border-slate-800">
                  run.bat
                </code>
              </div>
            </div>
          </div>

          {/* macOS/Linux EDR Telemetry Agent Installation Card */}
          <div className="p-6 rounded-2xl glass border border-emerald-500/20 shadow-xl space-y-4 bg-emerald-950/5">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-900 pb-2">
              <Terminal className="w-4.5 h-4.5 text-emerald-400" />
              macOS / Linux Bash EDR Agent
            </h3>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Deploy a lightweight UNIX endpoint agent on macOS, Linux, or WSL. Streams active processes and socket connections.
            </p>

            <div className="space-y-3 pt-1">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Deploy via curl / bash (1-liner)</span>
                <code className="text-[10px] text-emerald-400 font-mono select-all break-all block p-2 bg-slate-900 rounded border border-slate-800">
                  {`curl -sL ${typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"}/api/agent/download-sh | bash`}
                </code>
              </div>

              <div className="flex gap-2.5">
                <a
                  href="/api/agent/download-sh"
                  download="aegis_agent.sh"
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-semibold shadow-lg transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Script (.sh)
                </a>
              </div>
            </div>
          </div>

          {/* Behavioral Agent Capabilities Details */}
          <div className="p-5 rounded-2xl glass border border-slate-800 space-y-3">
            <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold">EDR Capabilities</h4>
            <div className="text-[10px] text-slate-400 space-y-1.5 pl-1.5 font-sans">
              <div className="flex items-start gap-1.5">
                <span className="text-blue-400 font-bold">&bull;</span>
                <span><strong>Behavioral Audits</strong>: Monitors top active processes, active socket listeners, and service listings.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="text-blue-400 font-bold">&bull;</span>
                <span><strong>compromise Rule Matches</strong>: Ingesting payloads with indicators such as <em>mimikatz</em>, <em>set-mppreference</em>, or <em>vssadmin shadow deletes</em> will trigger instant high-fidelity cases.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="text-blue-400 font-bold">&bull;</span>
                <span><strong>Interval Streams</strong>: Streams automated telemetry packets back every 10 seconds.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
