import React, { createContext, useContext, type ReactNode } from "react";
import { Alert, SystemLog } from "../types";

export interface LocalBackendState {
  localTelemetry: any;
  localAlerts: Alert[];
  localLogs: SystemLog[];
  localBackendAvailable: boolean;
  wsConnected: boolean;
}

const defaultState: LocalBackendState = {
  localTelemetry: null,
  localAlerts: [],
  localLogs: [],
  localBackendAvailable: false,
  wsConnected: false,
};

const LocalBackendContext = createContext<LocalBackendState>(defaultState);

export function LocalBackendProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: LocalBackendState;
}) {
  return <LocalBackendContext.Provider value={value}>{children}</LocalBackendContext.Provider>;
}

export function useLocalBackend() {
  return useContext(LocalBackendContext);
}
