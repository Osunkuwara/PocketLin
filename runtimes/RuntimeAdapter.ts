import { RuntimeStatus, VirtualFile, ProcessItem } from '@/types/linux';

export interface IRuntimeAdapter {
  connect(): Promise<boolean>;
  disconnect(): Promise<void>;
  getStatus(): RuntimeStatus;
  createSession(): Promise<string>;
  executeCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string; exitCode: number }>;
  streamOutput(callback: (chunk: string) => void): void;
  terminateSession(sessionId: string): Promise<void>;
  listFiles(path: string): Promise<VirtualFile[]>;
  readFile(path: string): Promise<string>;
  writeFile(path: string, content: string): Promise<void>;
  deleteFile(path: string): Promise<void>;
  getProcesses(): Promise<ProcessItem[]>;
  killProcess(pid: number): Promise<boolean>;
  getSystemInfo(): Promise<Record<string, string>>;
}
