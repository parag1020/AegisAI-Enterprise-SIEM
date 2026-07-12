/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useLocalBackend } from "../contexts/LocalBackendContext";
import {
  TrendingUp,
  Activity,
  ShieldAlert,
  Cpu,
  HardDrive,
} from "lucide-react";

import EdrLiveMonitor from "./EdrLiveMonitor";

export default function AnalyticsView() {
  const { localTelemetry, localAlerts, localLogs } = useLocalBackend();
  const telemetry = localTelemetry ?? {};
  const alerts = Array.isArray(localAlerts) ? localAlerts : [];
  const logs = Array.isArray(localLogs) ? localLogs : [];

  const barChartWidth = 500;
  const barChartHeight = 220;

  const cpu = telemetry?.cpuUsage ?? 0;
  const ram = telemetry?.ramUsage ?? 0;
  const disk = telemetry?.diskUsage ?? 0;

  const categories = [
    { name: "CPU", value: Math.round(cpu), color: "#60a5fa" },
    { name: "RAM", value: Math.round(ram), color: "#c084fc" },
    { name: "Disk", value: Math.round(disk), color: "#38bdf8" },
    { name: "Alerts", value: alerts.length, color: "#f87171" },
    { name: "Logs", value: Math.min(logs.length, 50), color: "#fb7185" },
  ];

  const maxVal = 100;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-400" />
          Security Analytics Dashboard
        </h2>
        <p className="text-xs text-slate-400">
          Advanced SIEM incident categorization and operational defense metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Threat Category Distribution
          </h3>

          <div className="my-6">
            <svg className="w-full h-full" viewBox={`0 0 ${barChartWidth} ${barChartHeight}`}>
              <line x1="40" y1="20" x2="480" y2="20" stroke="#1e293b" strokeDasharray="3" />
              <line x1="40" y1="80" x2="480" y2="80" stroke="#1e293b" strokeDasharray="3" />
              <line x1="40" y1="140" x2="480" y2="140" stroke="#1e293b" strokeDasharray="3" />
              <line x1="40" y1="200" x2="480" y2="200" stroke="#334155" />

              {categories.map((cat, idx) => {
                const barWidth = 40;
                const gap = 50;
                const x = 60 + idx * (barWidth + gap);
                const barHeight = (cat.value / maxVal) * 160;
                const y = 200 - barHeight;

                return (
                  <g key={idx}>
                    <rect x={x} y={y} width={barWidth} height={barHeight} fill={cat.color} rx={4} />
                    <text x={x + barWidth / 2} y={y - 8} fill="#ffffff" textAnchor="middle" fontSize="10">
                      {cat.value}
                    </text>
                    <text x={x + barWidth / 2} y="215" fill="#94a3b8" textAnchor="middle" fontSize="9">
                      {cat.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="p-6 rounded-2xl glass border border-white/5 shadow-xl">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            Live Security KPIs
          </h3>

          <div className="mt-6 space-y-4">
            <div className="p-3 rounded-xl bg-slate-900/30 flex justify-between">
              <span>CPU Usage</span>
              <span className="font-bold">{telemetry?.cpuUsage ?? 0}%</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/30 flex justify-between">
              <span>RAM Usage</span>
              <span className="font-bold">{telemetry?.ramUsage ?? 0}%</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/30 flex justify-between">
              <span>Alerts</span>
              <span className="font-bold text-red-400">{alerts.length}</span>
            </div>

            <div className="p-3 bg-slate-900/30 border border-slate-800/60 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-950/50 border border-rose-500/20 rounded-lg text-rose-400">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-mono">Host Name</span>
                  <span className="text-sm font-extrabold text-slate-100">
                    {telemetry?.hostname ?? telemetry?.host ?? "LOCALHOST"}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-500/15">
                ONLINE
              </span>
            </div>

            <div className="p-3 bg-slate-900/30 border border-slate-800/60 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block font-mono">Active Alerts</span>
                <span className="text-sm font-extrabold text-red-400">{alerts.length}</span>
              </div>
              <span className="text-[10px] font-mono text-red-400">LIVE</span>
            </div>

            <div className="p-3 bg-slate-900/30 border border-slate-800/60 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block font-mono">Event Logs</span>
                <span className="text-sm font-extrabold text-cyan-400">{logs.length}</span>
              </div>
              <span className="text-[10px] font-mono text-cyan-400">LIVE</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono text-slate-500">
        <span>Processes: {telemetry?.processes?.length ?? 0}</span>
        <span>Connections: {telemetry?.connections?.length ?? 0}</span>
      </div>

      <EdrLiveMonitor />
    </div>
  );
}