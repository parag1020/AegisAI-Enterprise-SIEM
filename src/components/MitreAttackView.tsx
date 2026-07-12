/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { useLocalBackend } from "../contexts/LocalBackendContext";
import { Alert } from "../types";
import { Target, ShieldAlert, Sparkles } from "lucide-react";

interface MitreTechnique {
  id: string;
  name: string;
  details: string;
}

interface MitreTactic {
  tactic: string;
  description: string;
  techniques: MitreTechnique[];
}

export default function MitreAttackView() {
  // MITRE Standard Matrix Core tactics and their techniques
  const mitreMatrix: MitreTactic[] = [
    {
      tactic: "Initial Access (TA0001)",
      description: "Adversaries trying to gain entry to your network.",
      techniques: [
        { id: "T1190", name: "Exploit Public-Facing Application", details: "Using software errors on target web gateways." },
        { id: "T1566", name: "Phishing Attachment", details: "Deploying credential traps in user documents." },
        { id: "T1078", name: "Valid Accounts", details: "Using captured legitimate domain credentials." }
      ]
    },
    {
      tactic: "Execution (TA0002)",
      description: "Adversaries running malicious payloads/scripts.",
      techniques: [
        { id: "T1059", name: "Command and Scripting Interpreter", details: "Calling PowerShell, CMD, or bash commands." },
        { id: "T1204", name: "User Execution", details: "Tricking local systems administrators to open payloads." }
      ]
    },
    {
      tactic: "Privilege Escalation (TA0004)",
      description: "Adversaries trying to gain higher permissions.",
      techniques: [
        { id: "T1068", name: "Exploitation for Privilege Escalation", details: "Corrupting kernel threads or memory buffers." },
        { id: "T1548", name: "Abuse Elevation Control Mechanism", details: "Bypassing Windows UAC prompts." }
      ]
    },
    {
      tactic: "Credential Access (TA0006)",
      description: "Adversaries stealing usernames and password values.",
      techniques: [
        { id: "T1110", name: "Brute Force", details: "Applying spray passwords against authentication protocols." },
        { id: "T1555", name: "Credentials from Password Stores", details: "Harvesting AWS credentials or local system caches." }
      ]
    },
    {
      tactic: "Command and Control (TA0011)",
      description: "Adversaries communicating with compromised hosts.",
      techniques: [
        { id: "T1071", name: "Application Layer Protocol: DNS", details: "Establishing cobalt strike beacons via DNS subdomains." },
        { id: "T1090", name: "Proxy Connection Routing", details: "Bypassing network rules with SOCKS5 gateways." }
      ]
    },
    {
      tactic: "Exfiltration (TA0010)",
      description: "Adversaries stealing enterprise databases.",
      techniques: [
        { id: "T1048", name: "Exfiltration Over Alternative Protocol", details: "Staging and packing archives out via SSH." }
      ]
    },
    {
      tactic: "Impact (TA0040)",
      description: "Adversaries trying to disrupt business networks.",
      techniques: [
        { id: "T1486", name: "Data Encrypted for Impact", details: "Executing ransomware scripts to block system drives." },
        { id: "T1485", name: "Data Destruction", details: "Force deleting partition tables or cold shadow copies." }
      ]
    }
  ];

  const [selectedTechnique, setSelectedTechnique] = useState<MitreTechnique>(mitreMatrix[0].techniques[0]);
  const [selectedTacticName, setSelectedTacticName] = useState<string>(mitreMatrix[0].tactic);
  const { localAlerts, localBackendAvailable } = useLocalBackend();
  const [liveAlerts, setLiveAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  useEffect(() => {
    if (!localBackendAvailable) {
      setLiveAlerts([]);
      setBackendError("Live backend unavailable");
      setLoading(false);
      return;
    }

    setLiveAlerts(Array.isArray(localAlerts) ? localAlerts : []);
    setBackendError(null);
    setLoading(false);
  }, [localAlerts, localBackendAvailable]);

  // Find if there is any active alert correlated to a technique or tactic
  const getCorrelatedAlerts = (techId: string) => {
    return liveAlerts.filter(a =>
      a.mitreTechnique?.includes(techId) ||
      a.description?.toLowerCase().includes(techId.toLowerCase()) ||
      a.rawPayload?.toLowerCase().includes(techId.toLowerCase())
    );
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-400" />
          MITRE ATT&CK Matrix Mapping
        </h2>
        <p className="text-xs text-slate-400">
          Enterprise tactics mapping framework showcasing defensive coverage and threat intelligence levels.
        </p>
      </div>

      {/* MITRE Coverage Scorecard */}
      <div className="p-4 rounded-xl glass border border-white/5 flex justify-between items-center flex-wrap gap-4 font-sans">
        <div className="space-y-1">
          <span className="text-[10px] text-purple-400 font-mono tracking-widest block font-bold">TACTICAL INTEL RANGE</span>
          <span className="text-base font-bold text-slate-200">Active Mappings: {liveAlerts.length} Ingested Vectors</span>
        </div>
        <div className="text-xs text-slate-400 max-w-md leading-relaxed">
          Each tactical quadrant highlights verified SIEM alert telemetry, allowing SOC Analysts to review attacker behavior models instantly.
        </div>
      </div>

      <div className={`rounded-xl border px-3 py-2 text-[10px] font-mono ${loading ? "border-blue-500/20 bg-blue-950/20 text-blue-300" : backendError ? "border-amber-500/20 bg-amber-950/20 text-amber-300" : "border-emerald-500/20 bg-emerald-950/20 text-emerald-300"}`}>
        {loading ? "Loading MITRE telemetry..." : backendError ? "Live backend unavailable" : "Live MITRE telemetry synchronized."}
      </div>

      {/* Grid Layout of Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-3">
        {mitreMatrix.map((item) => (
          <div 
            key={item.tactic} 
            className="rounded-xl glass border border-white/5 p-3 space-y-3 shadow-lg"
          >
            {/* Tactic Title */}
            <div className="min-h-[45px] pb-2 border-b border-slate-900 flex flex-col justify-between">
              <h4 className="text-[11px] font-bold text-slate-200 uppercase tracking-tight line-clamp-2">
                {item.tactic.split(" (")[0]}
              </h4>
              <span className="text-[9px] text-slate-500 font-mono">
                {item.tactic.split(" (")[1]?.replace(")", "")}
              </span>
            </div>

            {/* Techniques */}
            <div className="space-y-2">
              {item.techniques.map((tech) => {
                const correlatedAlerts = getCorrelatedAlerts(tech.id);
                const isThreatFound = correlatedAlerts.length > 0;
                const isSelected = selectedTechnique.id === tech.id;

                return (
                  <button
                    key={tech.id}
                    id={`btn-mitre-tech-${tech.id}`}
                    onClick={() => {
                      setSelectedTechnique(tech);
                      setSelectedTacticName(item.tactic);
                    }}
                    className={`w-full p-2.5 rounded-lg border text-left flex flex-col justify-between space-y-1.5 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-purple-950/45 border-purple-500/40 text-slate-100 shadow-md shadow-purple-500/5"
                        : isThreatFound
                          ? "bg-rose-950/20 border-rose-800/40 text-rose-300 animate-pulse"
                          : "bg-slate-900/40 border-slate-800/50 hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-[10px] font-mono font-bold">{tech.id}</span>
                      {isThreatFound && (
                        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                      )}
                    </div>
                    <span className="text-[11px] font-sans font-medium leading-snug line-clamp-2">{tech.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Details Box */}
      {selectedTechnique && (
        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-purple-400">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-base font-bold text-slate-200">
                Technique Profile: {selectedTechnique.name} ({selectedTechnique.id})
              </h3>
            </div>
            
            <div className="text-xs font-mono text-slate-400 bg-slate-900/60 p-3 rounded-lg border border-slate-800/30">
              <strong>MITRE Tactic Mapping:</strong> {selectedTacticName}
            </div>

            <div className="text-sm text-slate-300 leading-relaxed">
              <strong>Functional Behavior:</strong> {selectedTechnique.details} Adversaries often employ these vectors to execute malicious operations, exploit target system states, or exfiltrate private credentials.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/20 border border-slate-800/50 flex flex-col justify-between">
            <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Ingested Alerts
            </h4>

            {getCorrelatedAlerts(selectedTechnique.id).length > 0 ? (
              <div className="space-y-2 mt-3">
                {getCorrelatedAlerts(selectedTechnique.id).map(a => (
                  <div key={a.id} className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-800/30 text-xs text-rose-300 font-sans">
                    <strong>{a.title}</strong>
                    <span className="block text-[10px] text-slate-400 font-mono mt-0.5">Asset: {a.hostname}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-slate-500 text-xs font-mono my-auto">
                No active threat indicators matched this technique.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
