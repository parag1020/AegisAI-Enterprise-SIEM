/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  LayoutDashboard, ShieldAlert, Brain, Target, Database, Search, 
  Briefcase, Clock, FileText, TrendingUp, User, Settings, Info, 
  BookOpen, LogOut, Terminal, Activity, Globe 
} from "lucide-react";
import { UserSession } from "../types";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserSession | null;
  onLogout: () => void;
  alertsCount: number;
  casesCount: number;
}

export default function Navigation({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  onLogout, 
  alertsCount, 
  casesCount 
}: NavigationProps) {

  const menuItems = [
    { id: "dashboard", label: "SOC Dashboard", icon: LayoutDashboard },
    { id: "alerts", label: "Alert Center", icon: ShieldAlert, badge: alertsCount },
    { id: "ai-analysis", label: "AI Incident Analysis", icon: Brain },
    { id: "mitre", label: "MITRE ATT&CK Mapping", icon: Target },
    { id: "threat-intel", label: "Threat Intelligence", icon: Database },
    { id: "global-recon", label: "Global Threat Recon", icon: Globe },
    { id: "ioc-lookup", label: "IOC Threat Lookup", icon: Search },
    { id: "cases", label: "Case Management", icon: Briefcase, badge: casesCount },
    { id: "timeline", label: "Incident Timeline", icon: Clock },
    { id: "reports", label: "Audit Reports", icon: FileText },
    { id: "analytics", label: "Security Analytics", icon: TrendingUp },
    { id: "profile", label: "User Profile", icon: User },
    { id: "settings", label: "SIEM Settings", icon: Settings },
    { id: "about", label: "About AegisAI", icon: Info },
    { id: "documentation", label: "SOC Documentation", icon: BookOpen },
  ];

  return (
    <aside 
      id="aegis-sidebar" 
      className="w-64 glass border-r border-white/5 flex flex-col h-screen shrink-0 z-20"
    >
      {/* Brand Header */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center glow-purple shrink-0">
          <Terminal className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Aegis<span className="text-indigo-400">AI</span>
          </h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
            Autonomous SIEM
          </p>
        </div>
      </div>

      {/* Active Session Mini Display */}
      {currentUser && (
        <div className="px-6 py-4 border-b border-white/5 bg-white/2 flex items-center gap-3">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.fullName} 
            className="w-8 h-8 rounded-full border border-white/10 object-cover" 
          />
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-white truncate">{currentUser.fullName}</h3>
            <span className="text-[10px] text-slate-500 block">Sr. SOC Analyst</span>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              id={`nav-btn-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all duration-200 font-medium sidebar-item ${
                isActive 
                  ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <IconComponent className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              
              {item.badge !== undefined && item.badge > 0 ? (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                  isActive 
                    ? "bg-indigo-500/20 text-indigo-400" 
                    : "bg-white/5 text-slate-400"
                }`}>
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Creator Info */}
      <div className="p-4 border-t border-white/5 bg-[#050508]/40 flex flex-col gap-2">
        <button
          onClick={onLogout}
          id="btn-logout"
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit Console Session</span>
        </button>

        <div className="text-center pt-2 border-t border-white/5">
          <p className="text-[10px] text-slate-500 font-sans">
            Designed by <span className="text-slate-300 font-medium">Parag Patel</span>
          </p>
          <div className="flex justify-center gap-3 mt-1.5 text-slate-600">
            <a 
              href="https://www.linkedin.com/in/paragpatel-soc" 
              target="_blank" 
              rel="noreferrer" 
              className="text-[10px] hover:text-indigo-400 font-mono transition-colors"
            >
              LinkedIn
            </a>
            <span className="text-slate-800">&bull;</span>
            <a 
              href="https://github.com/parag1020" 
              target="_blank" 
              rel="noreferrer" 
              className="text-[10px] hover:text-indigo-400 font-mono transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
