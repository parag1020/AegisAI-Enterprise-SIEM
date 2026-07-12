/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Case, CaseStatus, AlertSeverity } from "../types";
import { Briefcase, AlertTriangle, UserPlus, Clock, MessageSquare, ShieldAlert, CheckCircle, Plus } from "lucide-react";
import DfirForensicsToolkit from "./DfirForensicsToolkit";

interface CaseManagementViewProps {
  cases: Case[];
  selectedCase: Case | null;
  setSelectedCase: (c: Case | null) => void;
  onAddCase: (newCase: Partial<Case>) => void;
  onUpdateCase: (id: string, updates: any) => void;
  onAddComment: (caseId: string, comment: { author: string; text: string }) => void;
}

export default function CaseManagementView({
  cases,
  selectedCase,
  setSelectedCase,
  onAddCase,
  onUpdateCase,
  onAddComment
}: CaseManagementViewProps) {
  const [commentText, setCommentText] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // New Case States
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newSeverity, setNewSeverity] = useState(AlertSeverity.HIGH);
  const [newAssigned, setNewAssigned] = useState("Parag Patel");

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    onAddCase({
      title: newTitle,
      description: newDesc,
      severity: newSeverity,
      assignedTo: newAssigned
    });

    setNewTitle("");
    setNewDesc("");
    setShowAddForm(false);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase || !commentText.trim()) return;

    onAddComment(selectedCase.id, {
      author: "Parag Patel", // Default investigator
      text: commentText
    });

    // Hot update local state object so user sees it right away
    const updatedComments = [
      ...selectedCase.comments,
      {
        id: `cmt_${Date.now()}`,
        author: "Parag Patel",
        timestamp: new Date().toISOString(),
        text: commentText
      }
    ];
    setSelectedCase({ ...selectedCase, comments: updatedComments });
    setCommentText("");
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-blue-400" />
            Case Management
          </h2>
          <p className="text-xs text-slate-400">
            Investigate, assign, and comment on enterprise security incidents.
          </p>
        </div>
        <button
          id="btn-case-form-toggle"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? "Close Form" : "Create Security Case"}
        </button>
      </div>

      {/* Create Case Form Overlay */}
      {showAddForm && (
        <form onSubmit={handleCreateCase} className="p-5 rounded-2xl glass border border-white/5 shadow-xl space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-200">Compile Incident Case</h3>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Case Title *</label>
              <input
                type="text"
                id="case-title-input"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Host Privilege Escalation Audit - HR Subnet"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Severity Level</label>
                <select
                  id="case-severity-select"
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as AlertSeverity)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Assigned Investigator</label>
                <select
                  id="case-assigned-select"
                  value={newAssigned}
                  onChange={(e) => setNewAssigned(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="Parag Patel">Parag Patel (Senior Lead)</option>
                  <option value="Beta Analyst">Beta Analyst (L1 Support)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Incident Scope Description</label>
              <textarea
                id="case-desc-input"
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Scope out affected subnets, correlated syslog IDs, and threat vectors..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 resize-none focus:outline-none"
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
              id="case-submit-btn"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold"
            >
              Initialize Case File
            </button>
          </div>
        </form>
      )}

      {/* Main Board Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cases List Pane */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold mb-1">Active Incident Cases</div>
          
          {cases.map((c) => {
            const isSelected = selectedCase?.id === c.id;
            const isCritical = c.severity === AlertSeverity.CRITICAL;
            const isHigh = c.severity === AlertSeverity.HIGH;

            return (
              <div
                key={c.id}
                id={`case-card-${c.id}`}
                onClick={() => setSelectedCase(c)}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all duration-200 ${
                  isSelected 
                    ? "bg-slate-900/60 border-blue-500/40 shadow-lg shadow-blue-500/5" 
                    : "glass border-white/5 hover:bg-white/5"
                }`}
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                    isCritical 
                      ? "bg-rose-950/40 text-red-400 border border-rose-500/30" 
                      : isHigh 
                        ? "bg-amber-950/40 text-amber-400 border border-amber-500/30" 
                        : "bg-blue-950/40 text-blue-400 border border-blue-500/30"
                  }`}>
                    {c.severity}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{c.id}</span>
                </div>

                <h4 className="text-xs font-bold text-slate-200 leading-snug line-clamp-1">{c.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{c.description}</p>

                <div className="pt-3 mt-3 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span className="text-blue-400">Assigned: {c.assignedTo}</span>
                  <span className="uppercase">{c.status}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Case Investigation Pane */}
        <div className="lg:col-span-7">
          {selectedCase ? (
            <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl space-y-6">
              {/* Header metadata */}
              <div className="flex justify-between items-start flex-wrap gap-3 pb-4 border-b border-slate-900">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-blue-400 font-bold">{selectedCase.id}</span>
                    <span className="text-slate-600">&bull;</span>
                    <span className="text-[11px] font-mono text-slate-500">Created: {new Date(selectedCase.createdAt).toLocaleString()}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100">{selectedCase.title}</h3>
                </div>

                {/* Status Transitions */}
                <div className="flex gap-2">
                  <select
                    id="case-investigate-status"
                    value={selectedCase.status}
                    onChange={(e) => onUpdateCase(selectedCase.id, { status: e.target.value as CaseStatus, actor: "Parag Patel" })}
                    className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-300 focus:outline-none"
                  >
                    <option value="OPEN">Open</option>
                    <option value="INVESTIGATING">Investigating</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                  <select
                    id="case-investigate-assign"
                    value={selectedCase.assignedTo}
                    onChange={(e) => onUpdateCase(selectedCase.id, { assignedTo: e.target.value, actor: "Parag Patel" })}
                    className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-300 focus:outline-none"
                  >
                    <option value="Parag Patel">Parag Patel</option>
                    <option value="Beta Analyst">Beta Analyst</option>
                  </select>
                </div>
              </div>

              {/* Case Scope Description */}
              <div className="space-y-1.5">
                <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold">Scope of Intrusion</h4>
                <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800/30 text-xs text-slate-300 leading-relaxed">
                  {selectedCase.description}
                </div>
              </div>

              {/* Comments Feed */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Investigative Logs & Comments ({selectedCase.comments.length})
                </h4>

                <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                  {selectedCase.comments.length === 0 ? (
                    <p className="text-xs text-slate-500 font-mono text-center py-4">No analyst remarks documented. Insert update below.</p>
                  ) : (
                    selectedCase.comments.map((cmt) => (
                      <div key={cmt.id} className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/50 space-y-1">
                        <div className="flex justify-between text-[10px] font-mono text-slate-500">
                          <span className="text-blue-400 font-bold">{cmt.author}</span>
                          <span>{new Date(cmt.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{cmt.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Submit Comment */}
                <form onSubmit={handlePostComment} className="flex gap-2">
                  <input
                    type="text"
                    id="case-comment-input"
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Document forensic actions, evidence links, block status updates..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    id="btn-comment-submit"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors shrink-0"
                  >
                    Post Log
                  </button>
                </form>
              </div>

              {/* Forensics DFIR Toolkit */}
              <DfirForensicsToolkit caseId={selectedCase.id} onAddComment={onAddComment} />

              {/* Actionable Playbook History List */}
              <div className="space-y-1.5 pt-4 border-t border-slate-900">
                <h4 className="text-xs uppercase font-mono tracking-wider text-slate-500 font-bold">Audit Incident History</h4>
                <div className="space-y-1">
                  {selectedCase.history.slice(-3).map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                      <span>[{new Date(h.timestamp).toLocaleTimeString()}]</span>
                      <span className="text-purple-400 font-bold">{h.actor}</span>
                      <span className="truncate">&bull; {h.action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-16 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500 text-xs font-sans">
              Select an incident case from the boards board to audit the scope, assign leads, or post log evidence statements.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
