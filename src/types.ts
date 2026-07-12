/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum AlertSeverity {
  INFO = "INFO",
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum AlertStatus {
  NEW = "NEW",
  UNDER_INVESTIGATION = "UNDER_INVESTIGATION",
  RESOLVED = "RESOLVED",
  DISMISSED = "DISMISSED",
}

export interface Alert {
  id: string;
  title: string;
  source: string;
  category: string;
  severity: AlertSeverity;
  status: AlertStatus;
  timestamp: string;
  description: string;
  hostname: string;
  ipAddress: string;
  mitreTactic: string;
  mitreTechnique: string;
  rawPayload: string;
  aiExplanation?: string;
  aiRemediation?: string;
}

export enum CaseStatus {
  OPEN = "OPEN",
  INVESTIGATING = "INVESTIGATING",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED",
}

export interface CaseComment {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

export interface CaseHistoryEntry {
  timestamp: string;
  actor: string;
  action: string;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: CaseStatus;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  alertIds: string[];
  comments: CaseComment[];
  history: CaseHistoryEntry[];
}

export interface ThreatIntel {
  id: string;
  indicator: string;
  type: "IP" | "Domain" | "FileHash" | "Email";
  malwareFamily?: string;
  threatScore: number; // 0-100
  status: "Active" | "Inactive" | "Whitelisted";
  firstSeen: string;
  lastSeen: string;
  source: string;
  description: string;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  timestamp: string;
  title: string;
  description: string;
  actor: string;
  type: "alert" | "status" | "comment" | "assignment" | "remediation";
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: "INFO" | "WARNING" | "ERROR" | "SECURITY";
  component: string;
  message: string;
  user: string;
}

export interface Report {
  id: string;
  title: string;
  type: "Executive" | "Technical" | "Incident" | "Compliance";
  generatedAt: string;
  generatedBy: string;
  status: "Completed" | "Pending" | "Failed";
  format: "PDF" | "CSV";
  summary: string;
  sections: {
    executiveSummary: string;
    technicalAnalysis: string;
    affectedAssets: string;
    riskScore: number;
    timeline: string;
    mitreMapping: string;
    indicatorsOfCompromise: string;
    recommendations: string;
    conclusion: string;
  };
}

export interface UserSession {
  id: string;
  username: string;
  email: string;
  role: "Analyst" | "Senior Analyst" | "Admin" | "Guest";
  fullName: string;
  avatar: string;
}

export interface GeneralSettings {
  systemName: string;
  retentionDays: number;
  autoEscalate: boolean;
  notificationsEnabled: boolean;
  emailRecipient: string;
  activeIntegrations: string[];
}
