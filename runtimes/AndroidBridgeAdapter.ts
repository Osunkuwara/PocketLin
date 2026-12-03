import { IRuntimeAdapter } from './RuntimeAdapter';
import { RuntimeStatus, VirtualFile, ProcessItem } from '@/types/linux';

export class AndroidBridgeAdapter implements IRuntimeAdapter {
  private bridgeUrl: string = 'http://127.0.0.1:8080';
  private authToken: string = '';
  private connected: boolean = false;

  constructor(bridgeUrl?: string, authToken?: string) {
    if (bridgeUrl) this.bridgeUrl = bridgeUrl;
    if (authToken) this.authToken = authToken;
  }

  async connect(): Promise<boolean> {
    try {
      const res = await fetch(`${this.bridgeUrl}/api/health`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.authToken}`,
        },
      });
      if (res.ok) {
        this.connected = true;
        return true;
      }
    } catch {
      // Fallback or simulated connection state when bridge is not running on host yet
      this.connected = false;
    }
    return false;
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }

  getStatus(): RuntimeStatus {
    return {
      type: 'android',
      name: 'Android Termux + proot-distro Ubuntu',
      connected: this.connected,
      version: 'Ubuntu 22.04 LTS (Termux:X11)',
      architecture: 'aarch64 / arm64',
      memoryTotal: 4096,
      memoryUsed: 1420,
      cpuUsage: 24,
      latencyMs: this.connected ? 4 : undefined,
    };
  }

  async createSession(): Promise<string> {
    if (!this.connected) {
      return 'android-mock-session-' + Math.random().toString(36).substring(2, 9);
    }
    const res = await fetch(`${this.bridgeUrl}/api/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken}`,
      },
    });
    const data = await res.json();
    return data.sessionId;
  }

  async executeCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    if (!this.connected) {
      return {
        stdout: `[Android Bridge Simulated Execution]\nExecuted: ${command}\n`,
        stderr: '',
        exitCode: 0,
      };
    }
    try {
      const res = await fetch(`${this.bridgeUrl}/api/exec`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.authToken}`,
        },
        body: JSON.stringify({ command, cwd: cwd || '/home/ubuntu' }),
      });
      const data = await res.json();
      return { stdout: data.stdout || '', stderr: data.stderr || '', exitCode: data.exitCode || 0 };
    } catch (e: any) {
      return { stdout: '', stderr: `Bridge connection error: ${e.message}\n`, exitCode: 1 };
    }
  }

  streamOutput(_callback: (chunk: string) => void): void {
    // WebSocket streaming connection for Android bridge
  }

  async terminateSession(sessionId: string): Promise<void> {
    if (!this.connected) return;
    await fetch(`${this.bridgeUrl}/api/session/${sessionId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${this.authToken}` },
    });
  }

  async listFiles(path: string): Promise<VirtualFile[]> {
    if (!this.connected) {
      return [
        { path: '/home/ubuntu', name: 'ubuntu', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxr-xr-x' },
        { path: '/home/ubuntu/projects', name: 'projects', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxr-xr-x' },
      ];
    }
    const res = await fetch(`${this.bridgeUrl}/api/fs/list?path=${encodeURIComponent(path)}`, {
      headers: { 'Authorization': `Bearer ${this.authToken}` },
    });
    return res.json();
  }

  async readFile(path: string): Promise<string> {
    if (!this.connected) return `# Mock file content for ${path}\n`;
    const res = await fetch(`${this.bridgeUrl}/api/fs/read?path=${encodeURIComponent(path)}`, {
      headers: { 'Authorization': `Bearer ${this.authToken}` },
    });
    const data = await res.json();
    return data.content;
  }

  async writeFile(path: string, content: string): Promise<void> {
    if (!this.connected) return;
    await fetch(`${this.bridgeUrl}/api/fs/write`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken}`,
      },
      body: JSON.stringify({ path, content }),
    });
  }

  async deleteFile(path: string): Promise<void> {
    if (!this.connected) return;
    await fetch(`${this.bridgeUrl}/api/fs/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.authToken}`,
      },
      body: JSON.stringify({ path }),
    });
  }

  async getProcesses(): Promise<ProcessItem[]> {
    return [
      { pid: 1, name: 'termux', cpu: 0.5, memory: 45.0, status: 'running', user: 'u0_a123', command: 'com.termux' },
      { pid: 120, name: 'proot', cpu: 1.2, memory: 180.4, status: 'running', user: 'root', command: 'proot -r ubuntu' },
      { pid: 340, name: 'XFCE4', cpu: 3.4, memory: 310.0, status: 'running', user: 'ubuntu', command: 'xfce4-session' },
    ];
  }

  async killProcess(pid: number): Promise<boolean> {
    const res = await this.executeCommand(`kill -9 ${pid}`);
    return res.exitCode === 0;
  }

  async getSystemInfo(): Promise<Record<string, string>> {
    return {
      'OS': 'Ubuntu 22.04 LTS (Termux proot-distro)',
      'Kernel': 'Android Linux ARM64 (Non-Root PRoot)',
      'Display Server': 'Termux:X11 / XFCE4',
      'Bridge Status': this.connected ? 'Connected (Secure 127.0.0.1)' : 'Offline / Setup Required',
    };
  }
}
