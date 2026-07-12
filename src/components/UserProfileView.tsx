/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { UserSession } from "../types";
import { User, Shield, AtSign, Briefcase, Award, Save, Edit3, Check } from "lucide-react";

interface UserProfileViewProps {
  currentUser: UserSession | null;
  onUpdateProfile: (userId: string, updates: { fullName: string; email: string; team: string; bio: string }) => void;
}

export default function UserProfileView({ currentUser, onUpdateProfile }: UserProfileViewProps) {
  const [editing, setEditing] = useState(false);
  
  // Input fields
  const [fullName, setFullName] = useState(currentUser?.fullName || "Parag Patel");
  const [email, setEmail] = useState(currentUser?.email || "paragpateld1020@gmail.com");
  const [team, setTeam] = useState((currentUser as any)?.team || "Aegis Red Team & Incident Response");
  const [bio, setBio] = useState((currentUser as any)?.bio || "Senior SOC Analyst & Cybersecurity Researcher specializing in agentic security orchestration, threat mapping, and cloud vulnerability response.");

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    onUpdateProfile(currentUser.id, {
      fullName,
      email,
      team,
      bio
    });

    setSavedSuccess(true);
    setEditing(false);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <User className="w-6 h-6 text-blue-400" />
          SOC User Profile
        </h2>
        <p className="text-xs text-slate-400">
          Manage administrative identity and defensive responsibilities.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="max-w-3xl rounded-2xl glass border border-white/5 shadow-xl overflow-hidden">
        {/* Decorative Top Banner */}
        <div className="h-32 bg-gradient-to-r from-blue-900/40 via-indigo-950/40 to-purple-900/40 border-b border-slate-800 relative">
          <div className="absolute -bottom-10 left-8">
            <img
              src={currentUser.avatar}
              alt={currentUser.fullName}
              className="w-20 h-20 rounded-full border-2 border-purple-500 bg-slate-950 object-cover"
            />
          </div>
        </div>

        {/* Info Area */}
        <div className="pt-14 p-8 space-y-6">
          <div className="flex justify-between items-start flex-wrap gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                {fullName}
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-950/45 text-blue-400 border border-blue-500/20">
                  {currentUser.role}
                </span>
              </h3>
              <p className="text-xs text-purple-400 font-mono">{team}</p>
            </div>

            <button
              id="btn-profile-edit-toggle"
              onClick={() => setEditing(!editing)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold rounded-lg text-slate-300 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {editing ? "Discard Changes" : "Edit Profile"}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">Full Name</label>
                  <input
                    type="text"
                    id="profile-fullname-input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 font-mono block mb-1">Email Address</label>
                  <input
                    type="email"
                    id="profile-email-input"
                    required
                    value={email}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Operational Division Team</label>
                <input
                  type="text"
                  id="profile-team-input"
                  required
                  value={team}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
                  onChange={(e) => setTeam(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Defensive Bio & Researcher Overview</label>
                <textarea
                  id="profile-bio-input"
                  rows={3}
                  value={bio}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 resize-none focus:outline-none"
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  id="btn-profile-save"
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Bio View */}
              <div className="space-y-1.5">
                <h4 className="text-xs uppercase font-mono tracking-wider text-slate-500 font-bold">Investigator Bio</h4>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/20 p-4 rounded-xl border border-slate-850">
                  {bio}
                </p>
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-3 p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl">
                  <AtSign className="w-4.5 h-4.5 text-blue-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">COMMUNICATION OUTLET</span>
                    <span className="text-xs text-slate-300 font-medium">{email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-900/30 border border-slate-800/40 rounded-xl">
                  <Shield className="w-4.5 h-4.5 text-purple-400 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">SECURITY SECTOR ROLES</span>
                    <span className="text-xs text-slate-300 font-medium">{currentUser.role} (Lead IR Operator)</span>
                  </div>
                </div>
              </div>

              {savedSuccess && (
                <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-mono flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Profile variables synchronized and persisted successfully.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
