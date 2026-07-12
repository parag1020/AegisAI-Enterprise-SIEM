/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from "react";
import { AlertSeverity, Case, CaseStatus, TimelineEvent } from "../types";
import { Clock, ShieldAlert, Cpu } from "lucide-react";

interface TimelineViewProps {
  timelineEvents?: TimelineEvent[];
  cases?: Case[];
}

export default function TimelineView({ timelineEvents = [], cases: propCases = [] }: TimelineViewProps) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>("LIVE");
  const [liveEvents, setLiveEvents] = useState<TimelineEvent[]>(timelineEvents);
  const [loading, setLoading] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const seenEventIdsRef = useRef<Set<string>>(new Set());
  const scrollSnapshotRef = useRef<{ top: number; height: number } | null>(null);

  const liveCase: Case = {
    id: "LIVE",
    title: "Live SOC Timeline",
    description: "Real-time incident feed from the local backend.",
    severity: AlertSeverity.INFO,
    status: CaseStatus.OPEN,
    assignedTo: "SOC Team",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    alertIds: [],
    comments: [],
    history: [],
  };

  const cases: Case[] = propCases.length > 0 ? propCases : [liveCase];

  // Synchronize local events with upstream events prop
  useEffect(() => {
    if (!timelineEvents || timelineEvents.length === 0) return;
    setLiveEvents(prev => {
      const existing = new Set(prev.map(e => e.id));
      const combined = [...prev];
      timelineEvents.forEach(ev => {
        if (!existing.has(ev.id)) combined.push(ev);
      });
      return combined;
    });
  }, [timelineEvents]);

  useEffect(() => {
    const container = timelineContainerRef.current;
    const snapshot = scrollSnapshotRef.current;

    if (!container || !snapshot) {
      return;
    }

    const delta = container.scrollHeight - snapshot.height;
    container.scrollTop = snapshot.top + delta;
    scrollSnapshotRef.current = null;
  }, [liveEvents.length]);

  const activeCase = cases.find((c) => c.id === selectedCaseId);
  const activeEvents = [...liveEvents]
    .filter((event) => event.caseId === selectedCaseId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Clock className="w-6 h-6 text-blue-400" />
          Incident timeline Audit
        </h2>
        <p className="text-xs text-slate-400">
          Chronological mapping of security triggers, alerts, analyst interventions, and automated containment playbooks.
        </p>
      </div>

      {/* Selector and Metadata Summary */}
      <div className="p-5 rounded-2xl glass border border-white/5 shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-80">
          <label className="text-xs font-mono text-slate-400 block mb-1">Audit target Incident</label>
          <select
            id="timeline-case-select"
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}: {c.title.substring(0, 45)}...
              </option>
            ))}
          </select>
        </div>

        {activeCase && (
          <div className="text-xs text-slate-400 max-w-lg leading-relaxed font-sans space-y-1">
            <p><strong>Case Lead:</strong> <span className="text-blue-400">{activeCase.assignedTo}</span> &bull; <strong>Status:</strong> {activeCase.status}</p>
            <p><strong>Description:</strong> {activeCase.description}</p>
          </div>
        )}
      </div>

      {/* Vertical Timeline Display */}
      <div ref={timelineContainerRef} className="p-6 rounded-2xl glass border border-white/5 shadow-xl max-w-3xl">
        {loading && liveEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-500 font-mono text-xs">
            Loading Timeline...
          </div>
        ) : backendError && liveEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-500 font-mono text-xs">
            Live backend unavailable
          </div>
        ) : activeEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-500 font-mono text-xs">
            No chronological milestones mapped for this incident. Add remarks under Case Management.
          </div>
        ) : (
          <div className="relative border-l border-slate-800 ml-4 space-y-8 py-2">
            {activeEvents.map((event) => {
              const isAlert = event.type === "alert";
              const isRemediation = event.type === "remediation";
              const isStatus = event.type === "status";

              return (
                <div key={event.id} className="relative pl-8">
                  {/* Glowing Node Dot */}
                  <span className={`absolute -left-3.5 top-1.5 w-7 h-7 rounded-full border flex items-center justify-center shadow-lg ${
                    isAlert
                      ? "bg-rose-950 border-rose-500 text-rose-400 shadow-rose-500/10"
                      : isRemediation
                        ? "bg-emerald-950 border-emerald-500 text-emerald-400 shadow-emerald-500/10"
                        : isStatus
                          ? "bg-purple-950 border-purple-500 text-purple-400 shadow-purple-500/10"
                          : "bg-slate-900 border-slate-700 text-slate-400"
                  }`}>
                    {isAlert ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : isRemediation ? (
                      <Cpu className="w-3.5 h-3.5 animate-pulse" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </span>

                  {/* Event Details Card */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-slate-400 font-bold">{new Date(event.timestamp).toLocaleString()}</span>
                      <span className="text-slate-700">&bull;</span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">Actor: {event.actor}</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-200">{event.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">{event.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}