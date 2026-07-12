/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { GeneralSettings } from "../types";
import { Settings, Check, RefreshCw, Save, Mail, Trash2, Plus } from "lucide-react";

interface SettingsViewProps {
  settings: GeneralSettings;
  onUpdateSettings: (updates: Partial<GeneralSettings>) => void;
}

export default function SettingsView({ settings, onUpdateSettings }: SettingsViewProps) {
  const [sysName, setSysName] = useState(settings.systemName);
  const [retDays, setRetDays] = useState(settings.retentionDays);
  const [autoEsc, setAutoEsc] = useState(settings.autoEscalate);
  const [notifEn, setNotifEn] = useState(settings.notificationsEnabled);
  const [email, setEmail] = useState(settings.emailRecipient);
  const [integrations, setIntegrations] = useState<string[]>(settings.activeIntegrations);
  
  const [newIntegration, setNewIntegration] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      systemName: sysName,
      retentionDays: Number(retDays),
      autoEscalate: autoEsc,
      notificationsEnabled: notifEn,
      emailRecipient: email,
      activeIntegrations: integrations
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddIntegration = () => {
    if (!newIntegration.trim()) return;
    if (!integrations.includes(newIntegration)) {
      setIntegrations([...integrations, newIntegration]);
    }
    setNewIntegration("");
  };

  const handleRemoveIntegration = (item: string) => {
    setIntegrations(integrations.filter(i => i !== item));
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Settings className="w-6 h-6 text-blue-400" />
          SIEM Settings
        </h2>
        <p className="text-xs text-slate-400">
          Configure rule ingestion priorities, cloud endpoint sync intervals, and automated integrations.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Segment: Core Configuration */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass border border-white/5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2">Core SIEM Configuration</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 font-mono block mb-1">Corporate System Identifier</label>
              <input
                type="text"
                id="settings-sysname-input"
                required
                value={sysName}
                onChange={(e) => setSysName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">Telemetry Retention Days</label>
                <input
                  type="number"
                  id="settings-retdays-input"
                  required
                  value={retDays}
                  onChange={(e) => setRetDays(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-mono block mb-1">SOAR Escalation Notification Email</label>
                <input
                  type="email"
                  id="settings-email-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  id="settings-autoescalate-check"
                  checked={autoEsc}
                  onChange={(e) => setAutoEsc(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-800 text-blue-600 focus:ring-0"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-300 block">Autonomous Case Escalation</span>
                  <span className="text-slate-500 font-mono text-[10px]">Auto escalate ingested critical threats directly to active response boards.</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  id="settings-notif-check"
                  checked={notifEn}
                  onChange={(e) => setNotifEn(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-800 text-blue-600 focus:ring-0"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-300 block">Email Inbound Notification Triggers</span>
                  <span className="text-slate-500 font-mono text-[10px]">Dispatch incident alerts instantly to security managers.</span>
                </div>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-900 flex justify-between items-center flex-wrap gap-2">
            {saveSuccess ? (
              <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                <Check className="w-4 h-4" /> Config variables synchronized.
              </span>
            ) : (
              <span className="text-[10px] text-slate-500 font-mono">Changes require database authorization.</span>
            )}
            
            <button
              type="submit"
              id="btn-settings-save"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              Save Settings
            </button>
          </div>
        </div>

        {/* Right Segment: Active Integrations */}
        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-900 pb-2">Defensive Cloud Integrations</h3>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                id="settings-new-integration"
                value={newIntegration}
                onChange={(e) => setNewIntegration(e.target.value)}
                placeholder="e.g. Defender ATP, Splunk"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                id="btn-add-integration"
                onClick={handleAddIntegration}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {integrations.map((item) => (
                <div 
                  key={item} 
                  className="flex justify-between items-center p-2.5 bg-slate-900/40 border border-slate-800/60 rounded-xl"
                >
                  <span className="text-xs text-slate-300 font-medium font-sans">{item}</span>
                  <button
                    type="button"
                    id={`btn-remove-integration-${item.replace(/\s+/g, '-')}`}
                    onClick={() => handleRemoveIntegration(item)}
                    className="p-1 rounded bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 hover:text-rose-300 border border-rose-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
