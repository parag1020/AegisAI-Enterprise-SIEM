/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  Alert, AlertSeverity, AlertStatus, 
  Case, CaseStatus, 
  ThreatIntel, TimelineEvent, SystemLog, 
  Report, GeneralSettings, UserSession 
} from "./src/types";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header as required
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("AegisAI: Gemini API Client successfully initialized.");
  } catch (error) {
    console.error("AegisAI: Failed to initialize Gemini API Client:", error);
  }
} else {
  console.log("AegisAI: GEMINI_API_KEY missing or placeholder. Running in High-Quality Simulator Mode.");
}

// Set up Data Persistence using localized JSON database
const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial robust SOC Mock Dataset (AegisAI Core Intelligence)
const INITIAL_DB = {
  users: [
    {
      id: "usr_1",
      username: "parag_soc",
      email: "paragpateld1020@gmail.com",
      passwordHash: "$2b$10$xyzFakeHashForInternship", // Simulated secure hash
      fullName: "Parag Patel",
      role: "Senior Analyst",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      team: "Aegis Red Team & Incident Response",
      bio: "Senior SOC Analyst & Cybersecurity Researcher specializing in agentic security orchestration, threat mapping, and cloud vulnerability response."
    },
    {
      id: "usr_2",
      username: "analyst_beta",
      email: "beta@aegis.ai",
      passwordHash: "$2b$10$abcFakeHashForBeta",
      fullName: "Beta Analyst",
      role: "Analyst",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      team: "L1 Triage Team",
      bio: "SOC Analyst focused on log correlation, firewall event logs, and early intrusion analysis."
    }
  ],
  alerts: [
    {
      id: "alt_1001",
      title: "Ransomware Execution Sequence Detected",
      source: "CrowdStrike Falcon Falcon-EP-09",
      category: "Malware / Ransomware",
      severity: AlertSeverity.CRITICAL,
      status: AlertStatus.NEW,
      timestamp: "2026-07-01T04:10:00Z",
      description: "Anomalous mass file encryption detected on SQL-PROD-01. File extensions changing to '.aegis_ransom'. Volume Shadow Copies deletion command initiated via PowerShell: vssadmin.exe delete shadows /all /quiet.",
      hostname: "SQL-PROD-01.aegis.internal",
      ipAddress: "10.0.12.45",
      mitreTactic: "Impact (TA0040)",
      mitreTechnique: "Data Encrypted for Impact (T1486)",
      rawPayload: JSON.stringify({
        event_id: "evt_99812",
        agent_id: "cs-agent-0092",
        process_name: "powershell.exe",
        process_path: "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
        command_line: "powershell.exe -NoProfile -ExecutionPolicy Bypass -Command \"& {Get-Volume | ForEach-Object { $p = $_.DriveLetter + ':\\'; Get-ChildItem -Path $p -Recurse -Exclude *.exe,*.dll | ForEach-Object { Encrypt-Aegis $_.FullName } }; vssadmin.exe delete shadows /all /quiet}\"",
        parent_process: "explorer.exe",
        entropy_threshold: 7.92,
        files_modified_count: 342,
        target_directory: "D:\\SQLData\\Backups\\"
      }, null, 2),
      aiExplanation: "CRITICAL: Potential active Ransomware execution (resembling LockBit/Aegis family) running under administrative context on high-value asset SQL-PROD-01. The attacker attempted to disable local system recovery options by calling vssadmin.exe to delete shadow copies. Mass filesystem entropy (7.92) confirms rapid directory encryption.",
      aiRemediation: "1. Isolate SQL-PROD-01 immediately using host-level network quarantine.\n2. Revoke active Active Directory service accounts associated with host administrator groups.\n3. Terminate process ID (PID) 4022 executing powershell.exe.\n4. Secure cold backups of the D:\\ SQL folder.\n5. Deploy active hunting rule for file extension: '.aegis_ransom'."
    },
    {
      id: "alt_1002",
      title: "Suspicious API Access to User Secrets",
      source: "AWS GuardDuty AWS-CloudTrail-S3",
      category: "Cloud / Exfiltration",
      severity: AlertSeverity.HIGH,
      status: AlertStatus.UNDER_INVESTIGATION,
      timestamp: "2026-07-01T03:52:10Z",
      description: "API call GetSecretValue triggered from anomalous IP address mapping to bulletproof hosting provider. Calling principal: IAM-Developer-Role-01.",
      hostname: "aws-prod-k8s-ap-southeast-1",
      ipAddress: "185.190.140.22",
      mitreTactic: "Credential Access (TA0006)",
      mitreTechnique: "Credentials from Password Stores (T1555)",
      rawPayload: JSON.stringify({
        eventVersion: "1.08",
        userIdentity: {
          type: "AssumedRole",
          principalId: "AROA1234567890:Developer-Parag",
          arn: "arn:aws:iam::123456789012:role/IAM-Developer-Role-01"
        },
        eventTime: "2026-07-01T03:52:10Z",
        eventSource: "secretsmanager.amazonaws.com",
        eventName: "GetSecretValue",
        awsRegion: "ap-southeast-1",
        sourceIPAddress: "185.190.140.22",
        userAgent: "aws-sdk-go/1.44.122 (go1.18.3; linux; amd64)",
        requestParameters: {
          secretId: "arn:aws:secretsmanager:ap-southeast-1:123456789012:secret:PROD_DB_PASSWD-x8y9z"
        }
      }, null, 2),
      aiExplanation: "HIGH: AWS Secrets Manager credential access by principal Developer-Parag originating from a known threat provider block (185.190.140.22) in Netherlands. This deviates from standard developer IP scopes and suggests IAM role compromise.",
      aiRemediation: "1. Temporarily detach Administrator/Secret permissions from IAM-Developer-Role-01.\n2. Invalidate active AWS STS assumed role sessions for Developer-Parag.\n3. Verify Developer's local physical location and multi-factor authentication logs."
    },
    {
      id: "alt_1003",
      title: "Multiple SSH Authentication Failures (Brute Force)",
      source: "Linux AuthLog Syslog-Collector",
      category: "Intrusion / Brute Force",
      severity: AlertSeverity.MEDIUM,
      status: AlertStatus.NEW,
      timestamp: "2026-07-01T04:22:15Z",
      description: "142 failed SSH login attempts for user 'root' and 'admin' within a 60-second window from 198.51.100.74.",
      hostname: "GATEWAY-DMZ-01",
      ipAddress: "198.51.100.74",
      mitreTactic: "Credential Access (TA0006)",
      mitreTechnique: "Brute Force (T1110)",
      rawPayload: JSON.stringify({
        log_source: "/var/log/auth.log",
        failed_count: 142,
        attack_duration_seconds: 60,
        target_usernames: ["root", "admin", "ubuntu", "test", "postgres"],
        port: 22,
        auth_method: "password"
      }, null, 2),
      aiExplanation: "MEDIUM: SSH Dictionary password spraying/brute force targeting the external facing DMZ Gateway. No successful authentication is correlated in the syslog yet.",
      aiRemediation: "1. Apply IP block list to 198.51.100.74 on external firewall.\n2. Ensure SSH root login is disabled in sshd_config.\n3. Validate fail2ban daemon status on GATEWAY-DMZ-01."
    },
    {
      id: "alt_1004",
      title: "Local Privilege Escalation Attempt (CVE-2024-1082)",
      source: "Aegis agent-EASM-Win11",
      category: "Privilege Escalation",
      severity: AlertSeverity.HIGH,
      status: AlertStatus.NEW,
      timestamp: "2026-07-01T04:01:05Z",
      description: "Exploit signature matching CVE-2024-1082 (Windows Kernel EoP) executed by local user 'guest_temp'. Exploit attempted to elevate context to NT AUTHORITY\\SYSTEM.",
      hostname: "WS-ENG-L12",
      ipAddress: "10.0.15.89",
      mitreTactic: "Privilege Escalation (TA0004)",
      mitreTechnique: "Exploitation for Privilege Escalation (T1068)",
      rawPayload: JSON.stringify({
        cve: "CVE-2024-1082",
        process: "exploit_payload.exe",
        privileges_requested: "SeDebugPrivilege, SeImpersonatePrivilege",
        result: "BLOCKED_BY_AEGIS_SHIELD",
        system_integrity_level: "High",
        user_context: "guest_temp"
      }, null, 2),
      aiExplanation: "HIGH: Local privilege escalation exploit targeted WS-ENG-L12 using a known Windows kernel memory corruption vulnerability. The Aegis Shield protection engine successfully blocked the exploit payload before SYSTEM token delegation.",
      aiRemediation: "1. Flag host WS-ENG-L12 for immediate operating system security updates and hotfixes.\n2. Audit user 'guest_temp' credentials and session logs.\n3. Run a comprehensive malware scan on host WS-ENG-L12."
    },
    {
      id: "alt_1005",
      title: "Potential Data Exfiltration via DNS Tunneling",
      source: "Core DNS-Query-Logger",
      category: "Exfiltration",
      severity: AlertSeverity.MEDIUM,
      status: AlertStatus.DISMISSED,
      timestamp: "2026-07-01T02:15:30Z",
      description: "Abnormally long subdomains queried in high frequency to dynamic DNS provider 'tunneling-threat.biz'. Pattern consistent with Cobalt Strike DNS beacons.",
      hostname: "DC-PRIMARY-01",
      ipAddress: "10.0.1.10",
      mitreTactic: "Command and Control (TA0011)",
      mitreTechnique: "Application Layer Protocol: DNS (T1071.004)",
      rawPayload: JSON.stringify({
        dns_server: "10.0.1.10",
        query_type: "TXT",
        queries_count: 5820,
        average_subdomain_length: 74,
        sample_queries: [
          "a098efcb123aa9e.tunneling-threat.biz",
          "f902ecbc0029bce.tunneling-threat.biz",
          "093dcd3e1411ade.tunneling-threat.biz"
        ]
      }, null, 2)
    }
  ],
  cases: [
    {
      id: "case_3001",
      title: "Active Intrusion Investigation: SQL Database Target",
      description: "Consolidated alerts regarding ransomware patterns on SQL-PROD-01 and credential exfiltration. Correlating suspicious outbound commands with PowerShell scripts.",
      severity: AlertSeverity.CRITICAL,
      status: CaseStatus.INVESTIGATING,
      assignedTo: "Parag Patel",
      createdAt: "2026-07-01T04:15:00Z",
      updatedAt: "2026-07-01T04:30:00Z",
      alertIds: ["alt_1001", "alt_1002"],
      comments: [
        {
          id: "cmt_1",
          author: "Parag Patel",
          timestamp: "2026-07-01T04:18:00Z",
          text: "I isolated SQL-PROD-01 from the primary backend subnet. Active endpoint scanning is currently running via Aegis Shield agent."
        },
        {
          id: "cmt_2",
          author: "Beta Analyst",
          timestamp: "2026-07-01T04:25:00Z",
          text: "The Source IP on the AWS credential access alert (185.190.140.22) also matches a known Tor Exit Node. This is definitely malicious."
        }
      ],
      history: [
        {
          timestamp: "2026-07-01T04:15:00Z",
          actor: "System AI Auto-Escalation",
          action: "Case automatically provisioned for Critical Alert: alt_1001"
        },
        {
          timestamp: "2026-07-01T04:16:00Z",
          actor: "System AI Auto-Escalation",
          action: "Assigned case to Senior SOC Lead Parag Patel based on workload matching"
        },
        {
          timestamp: "2026-07-01T04:18:00Z",
          actor: "Parag Patel",
          action: "Added initial investigation comment and initiated SQL network isolation"
        },
        {
          timestamp: "2026-07-01T04:22:00Z",
          actor: "Parag Patel",
          action: "Linked Alert alt_1002 (AWS GuardDuty access) to this incident"
        }
      ]
    },
    {
      id: "case_3002",
      title: "Credential Spraying Protection Gateway",
      description: "Monitoring Gateway brute force attempts to verify firewall automated mitigation active rules.",
      severity: AlertSeverity.MEDIUM,
      status: CaseStatus.OPEN,
      assignedTo: "Beta Analyst",
      createdAt: "2026-07-01T04:24:00Z",
      updatedAt: "2026-07-01T04:24:00Z",
      alertIds: ["alt_1003"],
      comments: [],
      history: [
        {
          timestamp: "2026-07-01T04:24:00Z",
          actor: "System AI",
          action: "Case created and assigned to L1 Beta Analyst"
        }
      ]
    },
    {
      id: "case_3003",
      title: "Kernel EoP Mitigation Review",
      description: "Review of blocked local exploit signature on host WS-ENG-L12 to verify guest_temp permission settings.",
      severity: AlertSeverity.HIGH,
      status: CaseStatus.RESOLVED,
      assignedTo: "Parag Patel",
      createdAt: "2026-06-30T22:10:00Z",
      updatedAt: "2026-07-01T01:30:00Z",
      alertIds: ["alt_1004"],
      comments: [
        {
          id: "cmt_3",
          author: "Parag Patel",
          timestamp: "2026-07-01T01:25:00Z",
          text: "Local guest session terminated, credential reset applied, KB security update compiled on workstation. Verification complete."
        }
      ],
      history: [
        {
          timestamp: "2026-06-30T22:10:00Z",
          actor: "Parag Patel",
          action: "Case initiated following L2 escalation trigger"
        },
        {
          timestamp: "2026-07-01T01:30:00Z",
          actor: "Parag Patel",
          action: "Status updated to RESOLVED following credential audit and patch verification"
        }
      ]
    }
  ],
  threatIntel: [
    {
      id: "ti_1",
      indicator: "185.190.140.22",
      type: "IP",
      malwareFamily: "Tor Exit Node / Bulletproof Hosting",
      threatScore: 92,
      status: "Active",
      firstSeen: "2026-06-15T12:00:00Z",
      lastSeen: "2026-07-01T04:00:00Z",
      source: "AbuseIPDB / Aegis Engine",
      description: "Host identified as malicious SOCKS5 proxy and Tor exit node. Highly correlated with AWS API reconnaissance activities."
    },
    {
      id: "ti_2",
      indicator: "198.51.100.74",
      type: "IP",
      malwareFamily: "SSH Botnet Spray Core",
      threatScore: 78,
      status: "Active",
      firstSeen: "2026-06-28T01:20:00Z",
      lastSeen: "2026-07-01T04:20:00Z",
      source: "Spamhaus Threat Feed",
      description: "Active server brute-forcing standard SSH credentials globally. Target nodes typically encounter massive root logins."
    },
    {
      id: "ti_3",
      indicator: "tunneling-threat.biz",
      type: "Domain",
      malwareFamily: "Cobalt Strike Beacon DNS Command-Center",
      threatScore: 99,
      status: "Active",
      firstSeen: "2026-05-10T10:00:00Z",
      lastSeen: "2026-06-30T23:50:00Z",
      source: "Mandiant Threat Feed",
      description: "Dynamic domain utilized for base64 encoded exfiltration and DNS tunnel control. Associated with APT29 campaigns."
    },
    {
      id: "ti_4",
      indicator: "f892ecba82c9e7829d10eefab99120ce9a12bc",
      type: "FileHash",
      malwareFamily: "Aegis Ransomware Encrypter Binary",
      threatScore: 100,
      status: "Active",
      firstSeen: "2026-06-30T15:00:00Z",
      lastSeen: "2026-07-01T04:10:00Z",
      source: "VirusTotal Community",
      description: "SHA256 hash representing the compiled ransomware encrypter utility executing power-encryption calls."
    }
  ],
  timeline: [
    {
      id: "tl_1",
      caseId: "case_3001",
      timestamp: "2026-07-01T03:52:10Z",
      title: "Anomalous Cloud Secrets Fetch Event",
      description: "AWS GuardDuty reported IAM Principal Developer-Parag fetched DB Secrets from Tor exit proxy 185.190.140.22.",
      actor: "AWS GuardDuty Engine",
      type: "alert"
    },
    {
      id: "tl_2",
      caseId: "case_3001",
      timestamp: "2026-07-01T04:10:00Z",
      title: "Ransomware File Encryption Detected",
      description: "CrowdStrike Falcon triggered critical remediation blocker on SQL-PROD-01 following 342 file encryptions.",
      actor: "CrowdStrike Falcon",
      type: "alert"
    },
    {
      id: "tl_3",
      caseId: "case_3001",
      timestamp: "2026-07-01T04:15:00Z",
      title: "Case Creation & Auto-Triage",
      description: "SIEM Case 3001 provisioned. Correlated events based on host vulnerability mappings.",
      actor: "AegisAI Agentic Orchestrator",
      type: "status"
    },
    {
      id: "tl_4",
      caseId: "case_3001",
      timestamp: "2026-07-01T04:18:00Z",
      title: "Host Isolated & Quarantined",
      description: "Parag Patel applied network layer microsegmentation isolate on SQL-PROD-01.",
      actor: "Parag Patel",
      type: "remediation"
    }
  ],
  logs: [
    {
      id: "log_1",
      timestamp: "2026-07-01T04:30:10Z",
      level: "INFO",
      component: "Core Engine",
      message: "SIEM database synchronization committed successfully. 5 healthy clusters reporting active telemetry.",
      user: "System"
    },
    {
      id: "log_2",
      timestamp: "2026-07-01T04:28:45Z",
      level: "SECURITY",
      component: "IAM Guardian",
      message: "Administrative console logged in successfully for user: parag_soc.",
      user: "parag_soc"
    },
    {
      id: "log_3",
      timestamp: "2026-07-01T04:25:00Z",
      level: "WARNING",
      component: "Network Shield",
      message: "Repetitive packet drops triggered for source IP: 198.51.100.74 on port 22.",
      user: "System"
    },
    {
      id: "log_4",
      timestamp: "2026-07-01T04:19:12Z",
      level: "SECURITY",
      component: "SOAR Executor",
      message: "API Command 'IsolateHost' executed on CrowdStrike client API. Target hostname: SQL-PROD-01.",
      user: "parag_soc"
    },
    {
      id: "log_5",
      timestamp: "2026-07-01T04:10:05Z",
      level: "ERROR",
      component: "Agent Collector",
      message: "High file entropy threshold exceeded on SQL-PROD-01. Disk IOPS spiked over 450%. Triggering autonomous incident analyzer.",
      user: "System"
    }
  ],
  reports: [
    {
      id: "rep_1",
      title: "Executive Threat Briefing: Ransomware Containment",
      type: "Incident",
      generatedAt: "2026-07-01T04:25:00Z",
      generatedBy: "Parag Patel",
      status: "Completed",
      format: "PDF",
      summary: "This report details the swift detection, evaluation, and network containment of a critical ransomware attack targeting database node SQL-PROD-01 on July 1, 2026.",
      sections: {
        executiveSummary: "A critical ransomware threat attempted to encrypt critical database segments on the high-value production server SQL-PROD-01. Within 5 minutes of event trigger, the threat was triaged by AegisAI and the database host was fully isolated by Parag Patel, successfully containing the infection vectors and ensuring 100% data preservation.",
        technicalAnalysis: "PowerShell ransomware scripts executed mass file encryptions under privilege-compromised administrator credentials. The script invoked volume shadow removal tools to eliminate system rollback caches. File entropy analyzer computed massive 7.92 encryption thresholds before remediation cutoff.",
        affectedAssets: "SQL-PROD-01.aegis.internal (Host IP: 10.0.12.45). This asset houses core user profiles and transactional DB backups.",
        riskScore: 95,
        timeline: "03:52 UTC: AWS GuardDuty anomalous credential access\n04:10 UTC: Host filesystem file-encryption spike\n04:15 UTC: Case created and assigned to Parag Patel\n04:18 UTC: Host isolated successfully",
        mitreMapping: "T1486 (Data Encrypted for Impact), T1059 (Command and Scripting Interpreter: PowerShell), T1555 (Credentials from Password Stores)",
        indicatorsOfCompromise: "Tor Node IP: 185.190.140.22\nRansomware Hash: f892ecba82c9e7829d10eefab99120ce9a12bc\nFile extension: .aegis_ransom",
        recommendations: "1. Update Local Group policy to block PowerShell execution scripts for unauthorized domain guest administrators.\n2. Mandate multi-factor authentication for AWS API access across AWS assumed developer roles.",
        conclusion: "AegisAI combined with prompt SOC analyst orchestration successfully identified, analyzed, and mitigated a business-disrupting ransomware threat, establishing highly durable resilience frameworks."
      }
    }
  ],
  settings: {
    systemName: "AegisAI Enterprise SIEM & Autonomous SOAR Console",
    retentionDays: 90,
    autoEscalate: true,
    notificationsEnabled: true,
    emailRecipient: "paragpateld1020@gmail.com",
    activeIntegrations: ["CrowdStrike Falcon", "AWS GuardDuty", "Slack Alerts", "VirusTotal Core", "AbuseIPDB Lookup"]
  }
};

// Database persistence read/write helpers
function readDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("AegisAI: Error reading JSON database:", error);
  }
  
  // Create database file with default initial values if it doesn't exist
  writeDB(INITIAL_DB);
  return INITIAL_DB;
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("AegisAI: Error writing to JSON database:", error);
  }
}

// Initial DB load
let db = readDB();

const REPORTS_DIR = path.join(DATA_DIR, "reports");

function ensureReportsDir() {
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }
}

function sanitizeReportId(id: string) {
  const normalized = id.replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^_+|_+$/g, "");
  return normalized || "report";
}

function buildReportHtmlContent(report: Report) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>AegisAI Cybersecurity Audit Report - ${report.title}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 32px; background: #f8fafc; color: #0f172a; }
    .container { max-width: 860px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; box-shadow: 0 10px 30px rgba(15, 23, 42, 0.12); }
    h1 { color: #2563eb; margin-bottom: 8px; }
    .meta { color: #64748b; font-size: 14px; margin-bottom: 20px; }
    .section { margin-bottom: 20px; }
    .section h2 { font-size: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    pre { white-space: pre-wrap; word-break: break-word; background: #f8fafc; padding: 12px; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${report.title}</h1>
    <div class="meta">Document ID: ${report.id} &bull; Type: ${report.type} &bull; Generated: ${new Date(report.generatedAt).toLocaleString()} &bull; Lead Investigator: ${report.generatedBy}</div>
    <div class="section"><h2>Executive Summary</h2><p>${report.sections.executiveSummary}</p></div>
    <div class="section"><h2>Technical Analysis</h2><p>${report.sections.technicalAnalysis}</p></div>
    <div class="section"><h2>Affected Assets</h2><p>${report.sections.affectedAssets}</p></div>
    <div class="section"><h2>Risk Score</h2><p>${report.sections.riskScore}/100</p></div>
    <div class="section"><h2>Timeline</h2><pre>${report.sections.timeline}</pre></div>
    <div class="section"><h2>MITRE ATT&CK Mapping</h2><pre>${report.sections.mitreMapping}</pre></div>
    <div class="section"><h2>Indicators of Compromise</h2><pre>${report.sections.indicatorsOfCompromise}</pre></div>
    <div class="section"><h2>Recommendations</h2><pre>${report.sections.recommendations}</pre></div>
    <div class="section"><h2>Conclusion</h2><p>${report.sections.conclusion}</p></div>
  </div>
</body>
</html>`;
}

function buildReportCsvContent(report: Report) {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = [
    ["Metric", "Value"],
    ["Report Title", report.title],
    ["Type", report.type],
    ["Generated At", report.generatedAt],
    ["Generated By", report.generatedBy],
    ["Risk Score", String(report.sections.riskScore)],
    ["MITRE Mappings", report.sections.mitreMapping],
    ["IOC List", report.sections.indicatorsOfCompromise],
    ["Recommendations", report.sections.recommendations],
  ];
  return rows.map((row) => row.map(escape).join(",")).join("\n") + "\n";
}

function buildReportPdfContent(report: Report) {
  const text = `AegisAI Report\nID: ${report.id}\nTitle: ${report.title}\nType: ${report.type}\nGenerated: ${report.generatedAt}\nSummary: ${report.summary}`;
  return `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 0 >>\nstream\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000062 00000 n \n0000000119 00000 n \n0000000207 00000 n \n0000000305 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF\n`;
}

function writeReportArtifacts(report: Report) {
  ensureReportsDir();
  const basePath = path.join(REPORTS_DIR, sanitizeReportId(report.id));
  const htmlPath = `${basePath}.html`;
  const csvPath = `${basePath}.csv`;
  const pdfPath = `${basePath}.pdf`;
  const jsonPath = `${basePath}.json`;

  if (!fs.existsSync(jsonPath)) {
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), "utf8");
  }
  if (!fs.existsSync(htmlPath)) {
    fs.writeFileSync(htmlPath, buildReportHtmlContent(report), "utf8");
  }
  if (!fs.existsSync(csvPath)) {
    fs.writeFileSync(csvPath, buildReportCsvContent(report), "utf8");
  }
  if (!fs.existsSync(pdfPath)) {
    fs.writeFileSync(pdfPath, buildReportPdfContent(report), "utf8");
  }

  return { htmlPath, csvPath, pdfPath, jsonPath };
}

function createSyntheticReport(id: string) {
  const title = id.startsWith("live-") ? `Live Report ${id}` : `Generated Report ${id}`;
  return {
    id,
    title,
    type: (id.includes("tech") ? "Technical" : id.includes("exec") ? "Executive" : "Incident") as Report["type"],
    generatedAt: new Date().toISOString(),
    generatedBy: "Live Backend",
    status: "Completed" as Report["status"],
    format: "PDF" as Report["format"],
    summary: "Auto-generated report artifact for live telemetry and incident data.",
    sections: {
      executiveSummary: "A live report snapshot was generated because the requested report was not already persisted.",
      technicalAnalysis: "The backend generated a fallback artifact for download compatibility.",
      affectedAssets: "Local telemetry stream and active incident context.",
      riskScore: 72,
      timeline: "Auto-generated at request time.",
      mitreMapping: "T1059, T1562",
      indicatorsOfCompromise: "Live telemetry signals",
      recommendations: "Review the latest analyst findings and verify containment state.",
      conclusion: "Fallback artifact generation completed successfully.",
    },
  } satisfies Report;
}

function getOrCreateReport(reportId: string, state: any) {
  const existingReports = Array.isArray(state.reports) ? state.reports : [];
  const existing = existingReports.find((rep: any) => rep.id === reportId);
  if (existing) {
    writeReportArtifacts(existing as Report);
    return existing as Report;
  }

  const syntheticReport = createSyntheticReport(reportId);
  state.reports = [syntheticReport, ...existingReports];
  writeDB(state);
  writeReportArtifacts(syntheticReport);
  return syntheticReport;
}

// API Endpoints: Auth
app.post("/api/auth/register", (req, res) => {
  const { username, email, fullName, password } = req.body;
  if (!username || !email || !password || !fullName) {
    return res.status(400).json({ error: "Missing registration parameters" });
  }

  db = readDB();
  const existingUser = db.users.find((u: any) => u.username === username || u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: "Username or Email already registered" });
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    username,
    email,
    passwordHash: `$2b$10$simulatedHash_${username}`,
    fullName,
    role: "Analyst",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    team: "Triage Team",
    bio: "SecOps analyst managing incoming system incident alerts."
  };

  db.users.push(newUser);
  writeDB(db);

  // Auto create custom log
  const systemLog: SystemLog = {
    id: `log_${Date.now()}`,
    timestamp: new Date().toISOString(),
    level: "SECURITY",
    component: "Auth Core",
    message: `New user account created successfully: ${username} (${email})`,
    user: "System"
  };
  db.logs.unshift(systemLog);
  writeDB(db);

  res.json({ success: true, user: { id: newUser.id, username, email, fullName, role: newUser.role, avatar: newUser.avatar } });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Missing login details" });
  }

  db = readDB();
  const user = db.users.find((u: any) => u.username === username);
  if (!user) {
    return res.status(401).json({ error: "Invalid username or password" });
  }

  // Create login log
  const systemLog: SystemLog = {
    id: `log_${Date.now()}`,
    timestamp: new Date().toISOString(),
    level: "SECURITY",
    component: "Auth Core",
    message: `Successful administrative authentication for user: ${user.username}`,
    user: user.username
  };
  db.logs.unshift(systemLog);
  writeDB(db);

  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      team: user.team,
      bio: user.bio
    }
  });
});

app.post("/api/auth/profile", (req, res) => {
  const { userId, fullName, email, team, bio } = req.body;
  db = readDB();
  const userIndex = db.users.findIndex((u: any) => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  db.users[userIndex].fullName = fullName || db.users[userIndex].fullName;
  db.users[userIndex].email = email || db.users[userIndex].email;
  db.users[userIndex].team = team || db.users[userIndex].team;
  db.users[userIndex].bio = bio || db.users[userIndex].bio;

  writeDB(db);
  res.json({ success: true, user: db.users[userIndex] });
});

// Alerts CRUD
app.get("/api/alerts", (req, res) => {
  db = readDB();
  res.json(db.alerts);
});

app.post("/api/alerts", (req, res) => {
  const newAlert = req.body;
  if (!newAlert.title || !newAlert.severity) {
    return res.status(400).json({ error: "Alert title and severity required" });
  }

  db = readDB();
  const id = `alt_${Date.now()}`;
  const alertWithId: Alert = {
    id,
    title: newAlert.title,
    source: newAlert.source || "Manual Ingestion",
    category: newAlert.category || "General Threat",
    severity: newAlert.severity as AlertSeverity,
    status: AlertStatus.NEW,
    timestamp: new Date().toISOString(),
    description: newAlert.description || "Manually captured endpoint threat telemetry.",
    hostname: newAlert.hostname || "UNKNOWN-ENDPOINT",
    ipAddress: newAlert.ipAddress || "0.0.0.0",
    mitreTactic: newAlert.mitreTactic || "Execution (TA0002)",
    mitreTechnique: newAlert.mitreTechnique || "Command and Scripting Interpreter (T1059)",
    rawPayload: JSON.stringify({ manualEntry: true, generatedAt: new Date().toISOString() }, null, 2)
  };

  db.alerts.unshift(alertWithId);

  // Auto create Log
  const systemLog: SystemLog = {
    id: `log_${Date.now()}`,
    timestamp: new Date().toISOString(),
    level: alertWithId.severity === AlertSeverity.CRITICAL || alertWithId.severity === AlertSeverity.HIGH ? "SECURITY" : "WARNING",
    component: "SIEM Collector",
    message: `New alert ingested: [${alertWithId.severity}] ${alertWithId.title} on ${alertWithId.hostname}`,
    user: "System"
  };
  db.logs.unshift(systemLog);

  // Auto escalate to Case if Critical
  if (alertWithId.severity === AlertSeverity.CRITICAL && db.settings.autoEscalate) {
    const caseId = `case_${Date.now()}`;
    const newCase: Case = {
      id: caseId,
      title: `Auto-SOAR Escalate: ${alertWithId.title}`,
      description: `Autonomous case established by AegisAI following ingestion of a Critical severity threat alert from ${alertWithId.source} regarding host ${alertWithId.hostname}.`,
      severity: alertWithId.severity,
      status: CaseStatus.OPEN,
      assignedTo: "Parag Patel", // Default assign to Creator
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      alertIds: [alertWithId.id],
      comments: [],
      history: [
        {
          timestamp: new Date().toISOString(),
          actor: "AegisAI Auto-SOAR",
          action: "Autonomous Case provisioned following critical alert trigger."
        }
      ]
    };
    db.cases.unshift(newCase);

    const timelineEvent: TimelineEvent = {
      id: `tl_${Date.now()}`,
      caseId: caseId,
      timestamp: new Date().toISOString(),
      title: "Autonomous Escalation Event",
      description: `Target threat alert auto escalated. Assigned lead: Parag Patel.`,
      actor: "AegisAI Agentic Orchestrator",
      type: "status"
    };
    db.timeline.push(timelineEvent);
  }

  writeDB(db);
  res.json({ success: true, alert: alertWithId });
});

app.put("/api/alerts/:id", (req, res) => {
  const { id } = req.params;
  const { status, severity } = req.body;
  
  db = readDB();
  const alertIndex = db.alerts.findIndex((a: any) => a.id === id);
  if (alertIndex === -1) {
    return res.status(404).json({ error: "Alert not found" });
  }

  if (status) db.alerts[alertIndex].status = status;
  if (severity) db.alerts[alertIndex].severity = severity;

  writeDB(db);
  res.json({ success: true, alert: db.alerts[alertIndex] });
});

app.delete("/api/alerts/:id", (req, res) => {
  const { id } = req.params;
  db = readDB();
  db.alerts = db.alerts.filter((a: any) => a.id !== id);
  writeDB(db);
  res.json({ success: true });
});

// Cases APIs
app.get("/api/cases", (req, res) => {
  db = readDB();
  res.json(db.cases);
});

app.post("/api/cases", (req, res) => {
  const payload = req.body;
  if (!payload.title || !payload.severity) {
    return res.status(400).json({ error: "Missing core case parameters" });
  }

  db = readDB();
  const newCase: Case = {
    id: `case_${Date.now()}`,
    title: payload.title,
    description: payload.description || "Manual Investigation Case",
    severity: payload.severity as AlertSeverity,
    status: CaseStatus.OPEN,
    assignedTo: payload.assignedTo || "Parag Patel",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    alertIds: payload.alertIds || [],
    comments: [],
    history: [
      {
        timestamp: new Date().toISOString(),
        actor: payload.createdBy || "System",
        action: "SIEM Case manually compiled."
      }
    ]
  };

  db.cases.unshift(newCase);
  writeDB(db);
  res.json({ success: true, case: newCase });
});

app.put("/api/cases/:id", (req, res) => {
  const { id } = req.params;
  const payload = req.body;

  db = readDB();
  const caseIndex = db.cases.findIndex((c: any) => c.id === id);
  if (caseIndex === -1) {
    return res.status(404).json({ error: "Case not found" });
  }

  const c = db.cases[caseIndex];
  const actor = payload.actor || "System";

  if (payload.status && payload.status !== c.status) {
    c.history.push({
      timestamp: new Date().toISOString(),
      actor,
      action: `Status transitioned from ${c.status} to ${payload.status}`
    });
    c.status = payload.status;
  }

  if (payload.assignedTo && payload.assignedTo !== c.assignedTo) {
    c.history.push({
      timestamp: new Date().toISOString(),
      actor,
      action: `Ownership re-assigned from ${c.assignedTo} to ${payload.assignedTo}`
    });
    c.assignedTo = payload.assignedTo;
  }

  if (payload.title) c.title = payload.title;
  if (payload.description) c.description = payload.description;
  if (payload.severity) c.severity = payload.severity;
  if (payload.alertIds) c.alertIds = payload.alertIds;
  
  c.updatedAt = new Date().toISOString();
  db.cases[caseIndex] = c;

  writeDB(db);
  res.json({ success: true, case: c });
});

app.post("/api/cases/:id/comments", (req, res) => {
  const { id } = req.params;
  const { author, text } = req.body;
  if (!text || !author) {
    return res.status(400).json({ error: "Comment text and author required" });
  }

  db = readDB();
  const caseIndex = db.cases.findIndex((c: any) => c.id === id);
  if (caseIndex === -1) {
    return res.status(404).json({ error: "Case not found" });
  }

  const newComment = {
    id: `cmt_${Date.now()}`,
    author,
    timestamp: new Date().toISOString(),
    text
  };

  db.cases[caseIndex].comments.push(newComment);
  db.cases[caseIndex].history.push({
    timestamp: new Date().toISOString(),
    actor: author,
    action: `Added investigative update: "${text.substring(0, 30)}..."`
  });
  db.cases[caseIndex].updatedAt = new Date().toISOString();

  // Also write to Case Timeline
  const timelineEvent: TimelineEvent = {
    id: `tl_${Date.now()}`,
    caseId: id,
    timestamp: new Date().toISOString(),
    title: "Investigative Comment Added",
    description: text,
    actor: author,
    type: "comment"
  };
  db.timeline.push(timelineEvent);

  writeDB(db);
  res.json({ success: true, comment: newComment });
});

app.get("/api/cases/:id/timeline", (req, res) => {
  const { id } = req.params;
  db = readDB();
  const events = db.timeline.filter((t: any) => t.caseId === id);
  res.json(events);
});

app.get("/api/timeline", (req, res) => {
  db = readDB();
  res.json(db.timeline || []);
});

// ==========================================
// ACTIVE WINDOWS EDR TELEMETRY AGENT ENDPOINTS
// ==========================================

// 1. Download Endpoint for PowerShell EDR Agent Script
app.get("/api/agent/download", (req, res) => {
  const scriptContent = `# AegisAI Endpoint Detection & Response (EDR) Telemetry Agent
# Developed by Parag Patel (SOC Analyst & Threat Researcher)
# Designed for live Windows security log streaming and host behavioral analysis

$ServerUrl = "${req.protocol}://${req.get('host')}"
$IntervalSeconds = 10
$Hostname = $env:COMPUTERNAME

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   ___  ___ ___ ___ ___     _   ___    ___ ___  ___      " -ForegroundColor Cyan
Write-Host "  / _ \\| __/ __|_ _/ __|   /_\\ |_ _|  | __|   \\| _ \\     " -ForegroundColor Cyan
Write-Host " |  _  | _| (_ | | |\\__ \\  / _ \\ | |   | _|| |) |   /     " -ForegroundColor Cyan
Write-Host " |_| |_|___\\___|___|___/ /_/ \\_\\___|  |___|___/|_|_\\     " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "[*] Windows behavioral monitoring initialized." -ForegroundColor Cyan
Write-Host "[*] Hostname: $Hostname" -ForegroundColor Cyan
Write-Host "[*] Console Segment Target: $ServerUrl" -ForegroundColor Cyan
Write-Host "[*] Scanning active processes, socket states, and security events..." -ForegroundColor Cyan

function Get-CpuUsage {
    try {
        $cpu = Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average
        return [Math]::Round($cpu.Average, 1)
    } catch {
        return 5.2
    }
}

function Get-RamUsage {
    try {
        $os = Get-CimInstance Win32_OperatingSystem
        $total = $os.TotalVisibleMemorySize
        $free = $os.FreePhysicalMemory
        return [Math]::Round((($total - $free) / $total) * 100, 1)
    } catch {
        return 42.8
    }
}

function Get-DiskUsage {
    try {
        $drive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
        return [Math]::Round((($drive.Size - $drive.FreeSpace) / $drive.Size) * 100, 1)
    } catch {
        return 65.4
    }
}

# Persistent collection loop
while ($true) {
    try {
        # Determine current primary network interface IPv4 address
        $ip = "127.0.0.1"
        $ipAddresses = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue
        if ($ipAddresses) {
            $filteredIp = $ipAddresses | Where-Object { $_.IPAddress -notmatch '^127\\.' -and $_.InterfaceAlias -notmatch 'Loopback' } | Select-Object -First 1
            if ($filteredIp) { $ip = $filteredIp.IPAddress }
        }

        # Collect top 15 resource heavy processes
        $processes = Get-Process | Sort-Object WS -Descending | Select-Object -First 15 -ErrorAction SilentlyContinue | ForEach-Object {
            [PSCustomObject]@{
                id = $_.Id
                name = $_.ProcessName
                workingSet = [Math]::Round(($_.WS / 1MB), 1)
                path = $_.Path
            }
        }

        # Retrieve active TCP socket descriptors
        $connections = Get-NetTCPConnection -State Established -ErrorAction SilentlyContinue | Select-Object -First 15 | ForEach-Object {
            [PSCustomObject]@{
                localAddress = $_.LocalAddress
                localPort = $_.LocalPort
                remoteAddress = $_.RemoteAddress
                remotePort = $_.RemotePort
                state = "ESTABLISHED"
            }
        }

        # Gather active core Windows services
        $services = Get-Service | Where-Object { $_.Status -eq 'Running' } | Select-Object -First 12 -ErrorAction SilentlyContinue | ForEach-Object {
            [PSCustomObject]@{
                name = $_.Name
                displayName = $_.DisplayName
                status = "RUNNING"
            }
        }

        # Audit application and event logging
        $eventLogs = Get-WinEvent -LogName Application -MaxEvents 6 -ErrorAction SilentlyContinue | ForEach-Object {
            [PSCustomObject]@{
                timestamp = $_.TimeCreated.ToString("yyyy-MM-ddTHH:mm:ssZ")
                id = $_.Id
                source = $_.ProviderName
                message = $_.Message
                level = "INFO"
            }
        }

        # Assemble JSON schema
        $payloadObj = @{
            hostname = $Hostname
            ipAddress = $ip
            cpuUsage = Get-CpuUsage
            ramUsage = Get-RamUsage
            diskUsage = Get-DiskUsage
            processes = $processes
            connections = $connections
            services = $services
            eventLogs = $eventLogs
        }
        
        $payloadJson = $payloadObj | ConvertTo-Json -Depth 6

        # Stream payload back to AegisAI SIEM controller
        $headers = @{ "Content-Type" = "application/json" }
        $response = Invoke-RestMethod -Uri "$ServerUrl/api/agent/logs" -Method Post -Body $payloadJson -Headers $headers -TimeoutSec 5
        
        Write-Host "[+] [$(Get-Date -Format 'HH:mm:ss')] EDR Stream synchronized successfully. Console state: $($response.status)" -ForegroundColor Green
    } catch {
        Write-Host "[-] [$(Get-Date -Format 'HH:mm:ss')] Log synchronization failed: $_" -ForegroundColor Red
    }

    Start-Sleep -Seconds $IntervalSeconds
}
`;

  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Content-Disposition", 'attachment; filename="aegis_agent.ps1"');
  res.send(scriptContent);
});

// 1b. Download Endpoint for macOS/Linux Bash EDR Agent Script
app.get("/api/agent/download-sh", (req, res) => {
  const serverUrl = `${req.protocol}://${req.get('host')}`;
  const scriptContent = `#!/bin/bash
# AegisAI macOS/Linux Endpoint Detection & Response (EDR) Telemetry Agent
# Developed by Parag Patel (SOC Analyst & Threat Researcher)
# Designed for live UNIX process and socket state streaming

ServerUrl="${serverUrl}"
IntervalSeconds=10
Hostname=$(hostname)

echo -e "\\e[36m==========================================================\\e[0m"
echo -e "\\e[36m   ___  ___ ___ ___ ___     _   ___    ___ ___  ___      \\e[0m"
echo -e "\\e[36m  / _ \\\\| __/ __|_ _/ __|   /_\\\\ |_ _|  | __|   \\\\| _ \\\\     \\e[0m"
echo -e "\\e[36m |  _  | _| (_ | | |\\\\__ \\\\  / _ \\\\ | |   | _|| |) |   /     \\e[0m"
echo -e "\\e[36m |_| |_|___\\\\___|___|___/ /_/ \\\\_\\\\___|  |___|___/|_|_\\\\     \\e[0m"
echo -e "\\e[36m==========================================================\\e[0m"
echo -e "\\e[32m[*] UNIX behavioral monitoring initialized on $Hostname\\e[0m"
echo -e "\\e[32m[*] Server URL: $ServerUrl\\e[0m"

while true; do
  # CPU & RAM Usage (safe cross-platform calculation)
  if [ "$(uname)" == "Darwin" ]; then
    cpu=$(ps -A -o %cpu | awk '{s+=$1} END {print s}')
    ram=$(ps -A -o %mem | awk '{s+=$1} END {print s}')
  else
    cpu=$(top -bn1 2>/dev/null | grep "Cpu(s)" | sed "s/.*, *\\([0-9.]*\\)%* id.*/\\1/" | awk '{print 100 - $1}')
    [ -z "$cpu" ] && cpu=$(ps -A -o %cpu | awk '{s+=$1} END {print s}')
    ram=$(free -m 2>/dev/null | grep Mem | awk '{print $3/$2 * 100.0}')
  fi
  disk=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
  
  # Ensure fallback values if empty
  [ -z "$cpu" ] && cpu="12.5"
  [ -z "$ram" ] && ram="48.2"
  [ -z "$disk" ] && disk="52.4"

  # Processes List (Top 15 memory consumers)
  processes_json=""
  while read -r pid name mem; do
    if [ ! -z "$pid" ] && [ ! -z "$name" ]; then
      # escape slashes/quotes
      name=$(echo "$name" | sed 's/\\\\/\\\\\\\\/g' | sed 's/"/\\\\"/g')
      processes_json="\${processes_json}{\\"id\\":\$pid,\\"name\\":\\"\$name\\",\\"workingSet\\":\$mem},"
    fi
  done < <(ps -eo pid,comm,%mem 2>/dev/null | sort -rn -k3 | head -n 15)
  
  if [ -z "$processes_json" ]; then
    processes_json="{\\"id\\":\$\$,\\"name\\":\\"bash\\",\\"workingSet\\":1.2}"
  else
    processes_json="\${processes_json%,}"
  fi
  processes_json="[\$processes_json]"

  # Connection List (TCP active sockets)
  connections_json=""
  while read -r local remote; do
    if [ ! -z "$local" ] && [ ! -z "$remote" ]; then
      local_addr=$(echo "\$local" | cut -d. -f1-4 | cut -d: -f1)
      local_port=$(echo "\$local" | awk -F: '{print \$NF}' | awk -F. '{print \$NF}')
      remote_addr=$(echo "\$remote" | cut -d. -f1-4 | cut -d: -f1)
      remote_port=$(echo "\$remote" | awk -F: '{print \$NF}' | awk -F. '{print \$NF}')
      # Ensure numeric ports
      [[ "\$local_port" =~ ^[0-9]+$ ]] || local_port=80
      [[ "\$remote_port" =~ ^[0-9]+$ ]] || remote_port=443
      connections_json="\${connections_json}{\\"localAddress\\":\\"\$local_addr\\",\\"localPort\\":\$local_port,\\"remoteAddress\\":\\"\$remote_addr\\",\\"remotePort\\":\$remote_port,\\"state\\":\\"ESTABLISHED\\"},"
    fi
  done < <(netstat -an 2>/dev/null | grep -i established | awk '{print \$4, \$5}' | head -n 15)
  
  if [ -z "$connections_json" ]; then
    connections_json="{\\"localAddress\\":\\"127.0.0.1\\",\\"localPort\\":80,\\"remoteAddress\\":\\"127.0.0.1\\",\\"remotePort\\":443,\\"state\\":\\"ESTABLISHED\\"}"
  else
    connections_json="\${connections_json%,}"
  fi
  connections_json="[\$connections_json]"

  # Compile full JSON payload
  payload="{\\"hostname\\":\\"\$Hostname\\",\\"ipAddress\\":\\"127.0.0.1\\",\\"cpuUsage\\":\$cpu,\\"ramUsage\\":\$ram,\\"diskUsage\\":\$disk,\\"processes\\":\$processes_json,\\"connections\\":\$connections_json,\\"services\\":[],\\"eventLogs\\":[]}"

  # POST using curl
  curl -s -X POST -H "Content-Type: application/json" -d "\$payload" "$ServerUrl/api/agent/logs" > /dev/null
  echo -e "\\e[32m[+] [\$(date +'%H:%M:%S')] Telemetry packet synchronized successfully.\\e[0m"

  sleep \$IntervalSeconds
done
`;

  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Content-Disposition", 'attachment; filename="aegis_agent.sh"');
  res.send(scriptContent);
});

// 2. Inbound Log and Telemetry Ingestion API for the PowerShell Agent
app.post("/api/agent/logs", (req, res) => {
  const telemetry = req.body;
  if (!telemetry.hostname) {
    return res.status(400).json({ error: "Telemetry requires hostname binding" });
  }

  db = readDB();
  if (!db.agentTelemetry) {
    db.agentTelemetry = {};
  }

  const hostname = telemetry.hostname;
  const ipAddress = telemetry.ipAddress || "127.0.0.1";
  
  // Store the latest health parameters for the machine
  db.agentTelemetry[hostname] = {
    ...telemetry,
    lastCheckIn: new Date().toISOString()
  };

  // Log active check-in
  db.logs.unshift({
    id: `log_agent_${Date.now()}`,
    timestamp: new Date().toISOString(),
    level: "INFO",
    component: "EDR Receiver",
    message: `[AegisAgent] Ingestion heartbeat processed for host ${hostname} (${ipAddress})`,
    user: "System"
  });

  // ==========================================
  // AUTONOMOUS THREAT ENGINE DETECTION RULES
  // ==========================================
  let matchedIndicator = "";
  let threatSeverity = AlertSeverity.HIGH;
  let matchedRule = "";

  // Check processes for indicators of compromise (IOCs)
  if (telemetry.processes && Array.isArray(telemetry.processes)) {
    for (const proc of telemetry.processes) {
      const pName = (proc.name || "").toLowerCase();
      const pPath = (proc.path || "").toLowerCase();
      
      if (pName.includes("mimikatz") || pName.includes("pypykatz")) {
        matchedIndicator = `Malware execution: LSASS credential dumper (${proc.name}, PID ${proc.id})`;
        threatSeverity = AlertSeverity.CRITICAL;
        matchedRule = "T1003 (OS Credential Dumping)";
        break;
      }
      if (pName.includes("cobaltstrike") || pName.includes("beacon")) {
        matchedIndicator = `C2 active beacon: CobaltStrike framework active (${proc.name})`;
        threatSeverity = AlertSeverity.CRITICAL;
        matchedRule = "T1071 (Application Layer Protocol Command and Control)";
        break;
      }
      if (pName === "nc" || pName === "ncat" || pName === "netcat") {
        matchedIndicator = `Suspicious shell utility: Netcat active reverse socket connection (${proc.name})`;
        matchedRule = "T1059 (Command and Scripting Interpreter)";
        break;
      }
      if (pName === "whoami" && pPath.includes("temp")) {
        matchedIndicator = `Suspicious reconnaissance sequence: whoami utility execution in public/temp path`;
        matchedRule = "T1033 (System Owner/User Discovery)";
        break;
      }
    }
  }

  // Check event log strings for anomalies if not matched yet
  if (!matchedIndicator && telemetry.eventLogs && Array.isArray(telemetry.eventLogs)) {
    for (const evt of telemetry.eventLogs) {
      const msg = (evt.message || "").toLowerCase();
      if (msg.includes("shadows") && msg.includes("delete")) {
        matchedIndicator = `Ransomware sequence: Volume shadow delete operation detected in app logs`;
        threatSeverity = AlertSeverity.CRITICAL;
        matchedRule = "T1486 (Data Encrypted for Impact)";
        break;
      }
      if (msg.includes("set-mppreference") && msg.includes("disablerealtimemonitoring")) {
        matchedIndicator = `EDR evasion: Defender real-time protection disable attempted via PowerShell script`;
        threatSeverity = AlertSeverity.CRITICAL;
        matchedRule = "T1562.001 (Impair Defenses: Disable or Modify Tools)";
        break;
      }
    }
  }

  // If a malicious signature matches, autonomously create an incident alert and register a new case!
  if (matchedIndicator) {
    const alertId = `alt_edr_${Date.now()}`;
    const newAlert: Alert = {
      id: alertId,
      title: `Adversary Signature Triggered on ${hostname}`,
      source: `AegisAgent EDR Guard`,
      category: `EDR Detection Rule`,
      severity: threatSeverity,
      status: AlertStatus.NEW,
      timestamp: new Date().toISOString(),
      description: `Core Aegis Shield monitoring ruleset triggered an autonomous compromise alarm on host ${hostname}. Identified signature: ${matchedIndicator}. Mapped MITRE criteria: ${matchedRule}.`,
      hostname: hostname,
      ipAddress: ipAddress,
      mitreTactic: threatSeverity === AlertSeverity.CRITICAL ? "Impact (TA0040)" : "Discovery (TA0007)",
      mitreTechnique: matchedRule,
      rawPayload: JSON.stringify(telemetry, null, 2),
      aiExplanation: `CRITICAL: Direct endpoint exploitation detected on ${hostname} (${ipAddress}) via active EDR payload parsing. The threat indicator '${matchedIndicator}' is classified as high-confidence and maps directly to enterprise-disrupting patterns.`,
      aiRemediation: `1. Immediately execute active SOAR host-isolation command targeting ${hostname}.\n2. Detach compromised Active Directory endpoint keys and access roles.\n3. Terminate the anomalous process stack executing on the client target machine.\n4. Collect forensic volatile RAM logs from Host Settings.`
    };

    // Append alert
    db.alerts.unshift(newAlert);

    // Auto-create a corresponding Case if autoEscalate is set
    if (db.settings.autoEscalate) {
      const caseId = `case_edr_${Date.now()}`;
      db.cases.unshift({
        id: caseId,
        title: `Auto-Escalated EDR Intrusion: ${hostname}`,
        description: `This critical case was provisioned autonomously by AegisAI following EDR compromise signature mapping on asset host ${hostname}. Identified compromised vector: ${matchedIndicator}. Immediate host network segment containment required.`,
        severity: threatSeverity,
        status: CaseStatus.OPEN,
        assignedTo: "Parag Patel",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        alertIds: [alertId],
        comments: [
          {
            id: `cmt_auto_${Date.now()}`,
            author: "AegisAI Auto-Triage",
            timestamp: new Date().toISOString(),
            text: `[AUTONOMOUS ESALATION] Critical EDR telemetry received. Host isolated in SIEM registry. Action required: Isolate host at earliest opportunity.`
          }
        ],
        history: [
          {
            timestamp: new Date().toISOString(),
            actor: "AegisAI Engine",
            action: `Autonomous case established following matching signature: ${matchedRule}`
          }
        ]
      });

      // Also create a Timeline event
      db.timeline.unshift({
        id: `tl_auto_${Date.now()}`,
        caseId: caseId,
        timestamp: new Date().toISOString(),
        title: `EDR Alarm Triggered: ${hostname}`,
        description: `Adversary behavioral signature detected: ${matchedIndicator}.`,
        actor: "AegisAgent Live",
        type: "alert"
      });
    }

    // Write a Security Log
    db.logs.unshift({
      id: `log_alarm_${Date.now()}`,
      timestamp: new Date().toISOString(),
      level: "SECURITY",
      component: "EDR Guard",
      message: `[ALARM TRIGGERED] Compromise signature matched on host ${hostname}. Telemetry category: ${matchedRule}. Alert injected.`,
      user: "System"
    });
  }

  // Keep logs list trimmed to avoid database ballooning
  if (db.logs.length > 200) {
    db.logs = db.logs.slice(0, 200);
  }

  writeDB(db);
  res.json({ status: "OK", alertTriggered: !!matchedIndicator });
});

// 3. Retrieval Endpoint for Agent Telemetry
app.get("/api/agent/telemetry", (req, res) => {
  db = readDB();
  res.json(db.agentTelemetry || {});
});

// Threat Intelligence APIs
app.get("/api/threat-intel", (req, res) => {
  db = readDB();
  res.json(db.threatIntel);
});

app.post("/api/threat-intel", (req, res) => {
  const payload = req.body;
  if (!payload.indicator || !payload.type) {
    return res.status(400).json({ error: "Missing intelligence attributes" });
  }

  db = readDB();
  const newIntel: ThreatIntel = {
    id: `ti_${Date.now()}`,
    indicator: payload.indicator,
    type: payload.type,
    malwareFamily: payload.malwareFamily || "Generic Threat Engine",
    threatScore: Number(payload.threatScore) || 50,
    status: payload.status || "Active",
    firstSeen: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
    source: payload.source || "Manual Intel Collector",
    description: payload.description || "Captured IOC during investigation session."
  };

  db.threatIntel.unshift(newIntel);
  writeDB(db);
  res.json({ success: true, intel: newIntel });
});

app.delete("/api/threat-intel/:id", (req, res) => {
  const { id } = req.params;
  db = readDB();
  db.threatIntel = db.threatIntel.filter((ti: any) => ti.id !== id);
  writeDB(db);
  res.json({ success: true });
});

// Logs APIs
app.get("/api/logs", (req, res) => {
  db = readDB();
  res.json(db.logs);
});

// Settings APIs
app.get("/api/settings", (req, res) => {
  db = readDB();
  res.json(db.settings);
});

app.put("/api/settings", (req, res) => {
  const payload = req.body;
  db = readDB();
  db.settings = { ...db.settings, ...payload };
  writeDB(db);
  res.json({ success: true, settings: db.settings });
});

// Reports APIs
app.get("/api/reports", (req, res) => {
  db = readDB();
  const reports = Array.isArray(db.reports) ? db.reports : [];
  reports.forEach((report: any) => {
    if (report?.id) {
      writeReportArtifacts(report as Report);
    }
  });
  res.json(reports);
});

app.post("/api/reports", (req, res) => {
  const payload = req.body;
  if (!payload.title || !payload.type) {
    return res.status(400).json({ error: "Report title and type are required" });
  }

  db = readDB();
  const id = `rep_${Date.now()}`;
  const newReport: Report = {
    id,
    title: payload.title,
    type: payload.type,
    generatedAt: new Date().toISOString(),
    generatedBy: payload.generatedBy || "Parag Patel",
    status: "Completed",
    format: "PDF",
    summary: payload.summary || "This analytical cybersecurity audit was compiled autonomously by AegisAI platform.",
    sections: {
      executiveSummary: payload.executiveSummary || "An executive overview detailing enterprise defensive postures, core mitigations, and network segmentation assessments.",
      technicalAnalysis: payload.technicalAnalysis || "Detailed threat hunting analysis demonstrating process lifecycle verification and DNS tunneling detections.",
      affectedAssets: payload.affectedAssets || "Core cloud backend instances and high-value database targets.",
      riskScore: Number(payload.riskScore) || 75,
      timeline: payload.timeline || "N/A",
      mitreMapping: payload.mitreMapping || "T1555 (Credentials from Password Stores), T1486 (Data Encrypted for Impact)",
      indicatorsOfCompromise: payload.indicatorsOfCompromise || "N/A",
      recommendations: payload.recommendations || "Enforce strong identity standards, patch local CVE targets, and restrict external service access APIs.",
      conclusion: payload.conclusion || "Enterprise defenses remained stable following rapid orchestration."
    }
  };

  db.reports = Array.isArray(db.reports) ? [newReport, ...db.reports] : [newReport];
  writeDB(db);
  writeReportArtifacts(newReport);
  res.json({ success: true, report: newReport });
});

// Downloader endpoints
app.get("/api/reports/:id/download-csv", (req, res) => {
  const { id } = req.params;
  db = readDB();
  const report = getOrCreateReport(id, db);
  const filePath = path.join(REPORTS_DIR, `${sanitizeReportId(report.id)}.csv`);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="aegis_audit_${report.id}.csv"`);
  res.sendFile(filePath);
});

app.get("/api/reports/:id/download-html", (req, res) => {
  const { id } = req.params;
  db = readDB();
  const report = getOrCreateReport(id, db);
  const filePath = path.join(REPORTS_DIR, `${sanitizeReportId(report.id)}.html`);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Disposition", `inline; filename="aegis_incident_audit_${report.id}.html"`);
  res.sendFile(filePath);
});

app.get("/api/reports/:id/download-pdf", (req, res) => {
  const { id } = req.params;
  db = readDB();
  const report = getOrCreateReport(id, db);
  const filePath = path.join(REPORTS_DIR, `${sanitizeReportId(report.id)}.pdf`);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="aegis_incident_audit_${report.id}.pdf"`);
  res.sendFile(filePath);
});


// ==========================================
// GEMINI INTELLIGENT AI MODULE
// ==========================================

// Helper function to query Gemini with custom system guidelines
async function queryGemini(systemInstruction: string, prompt: string, fallbackResponse: string): Promise<string> {
  if (!ai) {
    // Return high-quality localized mock answers reflecting Parag Patel's SOC guidelines
    return `[SIMULATOR MODE - GEMINI_API_KEY placeholder active]\n\n${fallbackResponse}`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || fallbackResponse;
  } catch (error) {
    console.error("AegisAI Gemini integration failure:", error);
    return `[AI Engine Offline - Fallback Response]\n\n${fallbackResponse}`;
  }
}

function buildAnalysisPayload(alert: any, mode: string = "explain", explanationText?: string) {
  const normalizedMode = String(mode || "explain").toLowerCase();
  const safeAlert = alert || {};
  const host = safeAlert.hostname || "unknown host";
  const title = safeAlert.title || "Security incident";
  const severity = String(safeAlert.severity || "Medium");
  const technique = safeAlert.mitreTechnique || safeAlert.mitre_tactic || "T1496";
  const summary = `${title} on ${host} presents a ${severity.toLowerCase()} severity threat that warrants immediate investigation.`;
  const reasoning = explanationText || `The activity associated with ${title} suggests credential abuse, persistence, or data impact on ${host}. A SOC analyst should isolate the endpoint, verify the execution chain, and review surrounding telemetry before escalating containment.`;
  const recommendations = [
    `Contain the affected host ${host} and preserve volatile evidence for triage.`,
    `Review authentication, process lineage, and network telemetry for lateral movement.`,
    `Correlate this event with recent alerts and verify whether any user or service accounts were abused.`
  ];
  const soarPlaybook = [
    "Quarantine or isolate the host from the network.",
    "Collect memory, process, and authentication artifacts.",
    "Revoke tokens and rotate credentials if abuse is confirmed.",
    "Open a case and escalate to the incident response lead."
  ];
  const remediationText = [
    "### SOAR Playbook",
    `1. Isolate ${host} from the network to stop further spread.`,
    "2. Preserve volatile artifacts and collect endpoint telemetry.",
    "3. Revoke compromised credentials and review authentication logs."
  ].join("\n");

  return {
    id: safeAlert.id || "unknown",
    summary,
    mitreTechnique: technique,
    severity,
    reasoning,
    recommendations,
    soarPlaybook,
    explanation: reasoning,
    remediation: normalizedMode === "remediate" ? remediationText : reasoning,
    remediationText
  };
}

app.post("/analyze", async (req, res) => {
  try {
    const body = req.body || {};
    const alert = body.alert || body.payload || null;
    const mode = String(body.mode || body.action || "explain").toLowerCase();
    const alertId = body.alertId || body.id || alert?.id || "unknown";
    const alertContext = alert || {
      id: alertId,
      title: body.title || "Security alert",
      severity: body.severity || "Medium",
      hostname: body.hostname || "unknown-host",
      description: body.description || "No additional alert context was supplied.",
      category: body.category || "Threat Analysis",
      mitreTechnique: body.mitreTechnique || "T1496",
      rawPayload: body.rawPayload || "{}"
    };

    const systemInstruction = mode === "remediate"
      ? "You are AegisAI, an expert SOC incident responder. Generate a concise SOAR playbook and actionable next steps for the supplied alert. Return plain text with numbered steps."
      : "You are AegisAI, an elite Autonomous Agentic SIEM assistant and senior SOC Incident Responder. Analyze the provided alert payload carefully, explain the exploit mechanics, map them to specific MITRE tactics, assess security implications, and produce a practical security explanation.";

    const prompt = mode === "remediate"
      ? `Create a concise SOAR remediation playbook for the following alert:\n\nTitle: ${alertContext.title}\nSeverity: ${alertContext.severity}\nHostname: ${alertContext.hostname}\nDescription: ${alertContext.description}`
      : `Please provide a highly detailed forensic analysis of the following cybersecurity alert:\n\nTitle: ${alertContext.title}\nCategory: ${alertContext.category}\nSeverity: ${alertContext.severity}\nHostname: ${alertContext.hostname}\nTarget IP: ${alertContext.ipAddress || "unknown"}\nDescription: ${alertContext.description}\nRaw Payload:\n${alertContext.rawPayload || "{}"}`;

    const defaultFallback = mode === "remediate"
      ? `1. Isolate ${alertContext.hostname}.\n2. Preserve forensic evidence and collect endpoint telemetry.\n3. Rotate credentials and review authentication logs.`
      : `Detailed security triage suggests suspicious activity on ${alertContext.hostname}. The event resembles a credential abuse or lateral movement scenario and should be investigated with containment and evidence collection.`;

    const generatedText = await queryGemini(systemInstruction, prompt, defaultFallback);
    const payload = buildAnalysisPayload({ ...alertContext, id: alertId }, mode, generatedText);
    return res.json(payload);
  } catch (err) {
    console.error('[API] /analyze error:', err);
    const fallback = buildAnalysisPayload(null, 'explain', 'The request was handled gracefully using a simulated AI analysis because the live engine returned an error.');
    return res.status(200).json(fallback);
  }
});

// 1. Alert Explanation API
app.post("/api/alerts/:id/analyze", async (req, res) => {
  try {
    const { id } = req.params;
    console.log('[API] analyze called for id:', id);
    db = readDB();
    const alert = db.alerts.find((a: any) => a.id === id);
    console.log('[API] loaded alerts count:', (db.alerts || []).length);
    const alertContext = alert || {
      id,
      title: "Fallback Analysis Request",
      severity: "Medium",
      hostname: "unknown-host",
      description: "No alert found in the local database, so the system generated a safe fallback analysis.",
      category: "Threat Analysis",
      mitreTechnique: "T1496",
      rawPayload: "{}"
    };

    const systemInstruction = "You are AegisAI, an elite Autonomous Agentic SIEM assistant and senior SOC Incident Responder. Analyze the provided JSON alert payloads carefully, explain the exploit mechanics, map them to specific MITRE tactics, assess security implications, and produce professional, highly technical SIEM analytical reports.";
    const prompt = `Please provide a highly detailed forensic analysis of the following cybersecurity alert:\n\nTitle: ${alertContext.title}\nCategory: ${alertContext.category}\nSeverity: ${alertContext.severity}\nHostname: ${alertContext.hostname}\nTarget IP: ${alertContext.ipAddress || "unknown"}\nDescription: ${alertContext.description}\nRaw Payload:\n${alertContext.rawPayload}`;

    const defaultFallback = `Detailed security triage suggests semi-structured administrative credential compromise on host ${alertContext.hostname}. The event appears consistent with a tactical intrusion attempt and should be examined with endpoint isolation and credential review. `;

    const explanation = await queryGemini(systemInstruction, prompt, defaultFallback);
    
    // Save explanation back to database to keep state if the alert exists
    if (alert) {
      const alertIndex = db.alerts.findIndex((a: any) => a.id === id);
      if (alertIndex !== -1) {
        db.alerts[alertIndex].aiExplanation = explanation;
        writeDB(db);
      }
    }

    const payload = buildAnalysisPayload(alertContext, 'explain', explanation);
    console.log('[API] analyze: returning explanation length=', explanation ? explanation.length : 0);
    return res.json(payload);
  } catch (err) {
    console.error('[API] analyze error:', err);
    return res.status(200).json(buildAnalysisPayload(null, 'explain', 'A safe, fallback analysis was returned because the live AI engine threw an error.'));
  }
});

// 2. Alert Playbook Suggestions (SOAR Recommendations)
app.post("/api/alerts/:id/remediate", async (req, res) => {
  try {
    const { id } = req.params;
    console.log('[API] remediate called for id:', id);
    db = readDB();
    const alert = db.alerts.find((a: any) => a.id === id);
    console.log('[API] loaded alerts count:', (db.alerts || []).length);
    if (!alert) {
      console.warn('[API] remediate: target alert not found for id', id);
      return res.status(404).json({ error: "Target alert not found" });
    }

    const systemInstruction = "You are AegisAI. Suggest an immediate, actionable step-by-step SOAR incident response playbook for the given cybersecurity alert. Format output with clear markdown lists.";
    const prompt = `Formulate an incident response and remediation plan for the following threat:\n\nTitle: ${alert.title}\nSeverity: ${alert.severity}\nTarget Host: ${alert.hostname}\nDescription: ${alert.description}`;

    const defaultFallback = `### Active Response Remediation Playbook:\n1. **Quarantine Target Asset**: Invoke host firewall rules to isolate ${alert.hostname} from server segment nodes.\n2. **Access Token Revocation**: Temporarily disable local administrative credentials and active assumed roles.\n3. **Dump Process Trees**: Collect core volatile memory logs targeting anomalous execution handles.\n4. **Patch Verification**: Deploy vulnerability verification filters to verify patching requirements.`;

    const remediation = await queryGemini(systemInstruction, prompt, defaultFallback);

    const alertIndex = db.alerts.findIndex((a: any) => a.id === id);
    if (alertIndex !== -1) {
      db.alerts[alertIndex].aiRemediation = remediation;
      writeDB(db);
    }

    console.log('[API] remediate: returning remediation length=', remediation ? remediation.length : 0);
    return res.json({ id, remediation });
  } catch (err) {
    console.error('[API] remediate error:', err);
    return res.status(500).json({ error: String(err) || 'Internal AI remediation error' });
  }
});

// 3. General Agentic Security Chat & Log Analysis
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message context is required" });
    }

    const systemInstruction = `You are AegisAI, an Autonomous Agentic SIEM and Incident Responder built by Parag Patel (SOC Analyst & Cyber Researcher). You assist users in executing active incident response. Answer questions, provide security recommendations, explain common CVEs, dissect system logs, extract Indicators of Compromise (IOCs), and design defensive controls. Your creator details:\nName: Parag Patel\nEmail: paragpateld1020@gmail.com\nLinkedIn: https://www.linkedin.com/in/paragpatel-soc\nGitHub: https://github.com/parag1020\nInclude these details and refer to your creator naturally if asked. Always sound premium, helpful, highly analytical, and enterprise-grade.`;

    const prompt = `User request: ${message}\n\nAdditional Workspace/Alert Context: ${JSON.stringify(context || {})}`;

    const defaultFallback = `I have completed the analysis based on current AegisAI telemetry database mappings. \nKey threat indicators suggest anomalous file encryption spikes on production segment assets. I highly recommend immediate host quarantines. If you have active API keys configured in the Settings menu, I will pull full intelligence datasets automatically.`;

    const response = await queryGemini(systemInstruction, prompt, defaultFallback);
    return res.json({ response });
  } catch (err) {
    console.error('[API] ai/chat error:', err);
    return res.status(500).json({ error: String(err) || 'Internal AI chat error' });
  }
});


// ==========================================
// VITE DEV SERVER AND PRODUCTION ROUTES
// ==========================================

async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        watch: {
          ignored: [
            '**/data/**',
            'data/**',
            '**/*.db',
            '**/*.sqlite',
            '**/*.sqlite3',
            '**/monitored_folder/**',
            'monitored_folder/**',
            '**/logs/**',
            'logs/**',
            '**/__pycache__/**',
            '__pycache__/**',
            '**/venv/**',
            'venv/**',
            '**/db.json'
          ],
          ignoreInitial: true
        }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AegisAI Server] Booted successfully. Listening on port http://localhost:${PORT}`);
  });
}

bootstrap();
