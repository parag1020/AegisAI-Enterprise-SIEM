/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, Mail, Linkedin, Github, User, Award, ExternalLink } from "lucide-react";

export default function AboutView() {
  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-400" />
          About AegisAI
        </h2>
        <p className="text-xs text-slate-400">
          Corporate credentials, engineering profile, and project metadata.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Side: Developer Profile */}
        <div className="md:col-span-5 p-6 rounded-2xl bg-slate-950/40 border border-slate-800/80 backdrop-blur-sm shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-purple-500 bg-slate-950 flex items-center justify-center text-slate-500 overflow-hidden">
                  <User className="w-10 h-10 text-slate-300" />
                </div>
                <span className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 rounded-full border-2 border-slate-950 flex items-center justify-center" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-100">Parag Patel</h3>
                <p className="text-xs text-purple-400 font-mono">Senior SOC Analyst & Incident Responder</p>
                <p className="text-[10px] text-slate-500 font-mono">Creator & Architect of AegisAI</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Cybersecurity Analyst with a strong focus on security operations (SOC), threat hunt automations, security information and event management (SIEM), and building AI-driven agentic response playbooks.
            </p>

            {/* Certifications and achievements list */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider font-bold">PROFESSIONAL FOCUS</span>
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-400" />
                  <span>SIEM Architecture & Syslog Parsing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-blue-400" />
                  <span>Incident Response & Containment Playbooks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-pink-400" />
                  <span>Malware Vector & MITRE ATT&CK Mapping</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Outlets */}
          <div className="pt-4 border-t border-slate-900 space-y-2">
            <span className="text-[10px] font-mono uppercase text-slate-500 tracking-wider block font-bold">CONTACT DIRECTORY</span>
            <div className="grid grid-cols-1 gap-2">
              <a
                id="btn-contact-email"
                href="mailto:paragpateld1020@gmail.com"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800 text-xs text-slate-300 font-mono transition-colors"
              >
                <Mail className="w-4 h-4 text-blue-400" />
                <span>paragpateld1020@gmail.com</span>
              </a>

              <a
                id="btn-contact-linkedin"
                href="https://www.linkedin.com/in/paragpatel-soc"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800 text-xs text-slate-300 font-mono transition-colors"
              >
                <Linkedin className="w-4 h-4 text-purple-400" />
                <span>linkedin.com/in/paragpatel-soc</span>
                <ExternalLink className="w-3 h-3 text-slate-600 ml-auto" />
              </a>

              <a
                id="btn-contact-github"
                href="https://github.com/parag1020"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/40 hover:bg-slate-800/40 border border-slate-800 text-xs text-slate-300 font-mono transition-colors"
              >
                <Github className="w-4 h-4 text-slate-200" />
                <span>github.com/parag1020</span>
                <ExternalLink className="w-3 h-3 text-slate-600 ml-auto" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Side: Project Architecture & Credentials */}
        <div className="md:col-span-7 p-6 rounded-2xl bg-slate-950/40 border border-slate-800/80 backdrop-blur-sm shadow-xl space-y-6">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Shield className="w-4.5 h-4.5 text-blue-400" />
              Autonomous Agentic SIEM Philosophy
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              AegisAI represents a leap forward in security automation. By shifting the workload of raw telemetry explanation, log parsing, and playbook orchestration onto fine-tuned AI agent models, we reduce critical incident MTTR from hours to seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-900/30 border border-slate-800/60 rounded-xl space-y-1">
              <span className="text-[10px] text-purple-400 font-mono font-bold block">01 / DISCOVERY LEVEL</span>
              <span className="text-sm font-bold text-slate-200 block">Autonomous Triage</span>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5 leading-relaxed">Gemini parsing engine summarizes complex syslog inputs on execution, highlighting the precise CVE paths being exploited.</p>
            </div>

            <div className="p-4 bg-slate-900/30 border border-slate-800/60 rounded-xl space-y-1">
              <span className="text-[10px] text-blue-400 font-mono font-bold block">02 / INTERVENTION LEVEL</span>
              <span className="text-sm font-bold text-slate-200 block">Playbook Containerization</span>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5 leading-relaxed">Integrated API orchestration modules dispatch container quarantine tasks, disabling compromised IAM roles immediately.</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/10 border border-slate-800/40 text-xs text-slate-400 leading-relaxed font-sans">
            <strong>Disclaimer:</strong> AegisAI is designed as an advanced academic and operational cybersecurity proof of concept. All threat alerts, threat scores, and mitigation steps have been aligned with enterprise SIEM standards to showcase compliance with industry standards.
          </div>
        </div>
      </div>
    </div>
  );
}
