export type RuntimeType = 'wasm' | 'android' | 'remote';

export interface RuntimeStatus {
  type: RuntimeType;
  name: string;
  connected: boolean;
  version: string;
  architecture: string;
  memoryTotal: number; // MB
  memoryUsed: number;
  cpuUsage: number; // percentage
  latencyMs?: number;
}

export interface VirtualFile {
  path: string;
  name: string;
  isDirectory: boolean;
  content?: string;
  size: number;
  updatedAt: number;
  permissions: string;
}

export interface ProcessItem {
  pid: number;
  name: string;
  cpu: number; // %
  memory: number; // MB
  status: 'running' | 'sleeping' | 'stopped';
  user: string;
  command: string;
}

export interface PackageItem {
  id: string;
  name: string;
  version: string;
  description: string;
  category: string;
  size: string;
  installed: boolean;
  installing?: boolean;
}

export interface NetworkDiagnosticsResult {
  type: 'ping' | 'dns' | 'http' | 'traceroute';
  target: string;
  timestamp: number;
  status: 'success' | 'failed' | 'timeout';
  latency?: number;
  details: string;
}

export interface WorkspaceSnapshot {
  id: string;
  name: string;
  timestamp: number;
  size: string;
  fileCount: number;
  description: string;
}

export interface Workspace {
  id: string;
  name: string;
  runtime: RuntimeType;
  createdAt: number;
  files: Record<string, VirtualFile>;
  snapshots: WorkspaceSnapshot[];
  environment: Record<string, string>;
}

export interface NotificationMessage {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
}

export interface AppWindowConfig {
  id: string;
  title: string;
  icon: string;
  component: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
}
