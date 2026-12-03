import { IRuntimeAdapter } from './RuntimeAdapter';
import { RuntimeStatus, VirtualFile, ProcessItem } from '@/types/linux';

export class WasmRuntimeAdapter implements IRuntimeAdapter {
  private status: RuntimeStatus = {
    type: 'wasm',
    name: 'Browser WebAssembly Linux (Alpine/Ubuntu Minimal)',
    connected: true,
    version: '5.15.0-wasm-generic',
    architecture: 'wasm32',
    memoryTotal: 512,
    memoryUsed: 128,
    cpuUsage: 12,
    latencyMs: 2,
  };

  private currentDir: string = '/home/user';
  private files: Record<string, VirtualFile> = {
    '/home/user': { path: '/home/user', name: 'user', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxr-xr-x' },
    '/home/user/welcome.txt': {
      path: '/home/user/welcome.txt',
      name: 'welcome.txt',
      isDirectory: false,
      content: 'Welcome to LINUX BOX WebAssembly Sandbox!\nYou have full terminal access, Python 3.10, Node.js v18, and local persistence.\nType "help" to see available commands.\n',
      size: 180,
      updatedAt: Date.now(),
      permissions: '-rw-r--r--',
    },
    '/home/user/script.py': {
      path: '/home/user/script.py',
      name: 'script.py',
      isDirectory: false,
      content: 'import sys\nprint("Hello from Python inside LINUX BOX!")\nprint(f"Python version: {sys.version}")\n',
      size: 110,
      updatedAt: Date.now(),
      permissions: '-rwxr-xr-x',
    },
    '/etc': { path: '/etc', name: 'etc', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxr-xr-x' },
    '/etc/hostname': { path: '/etc/hostname', name: 'hostname', isDirectory: false, content: 'linuxbox-wasm\n', size: 14, updatedAt: Date.now(), permissions: '-rw-r--r--' },
    '/var': { path: '/var', name: 'var', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxr-xr-x' },
    '/tmp': { path: '/tmp', name: 'tmp', isDirectory: true, size: 4096, updatedAt: Date.now(), permissions: 'drwxrwxrwt' },
  };

  private processes: ProcessItem[] = [
    { pid: 1, name: 'systemd', cpu: 0.1, memory: 14.2, status: 'running', user: 'root', command: '/sbin/init' },
    { pid: 42, name: 'bash', cpu: 0.2, memory: 8.5, status: 'running', user: 'user', command: '/bin/bash' },
    { pid: 108, name: 'node-bridge', cpu: 1.1, memory: 34.0, status: 'running', user: 'user', command: 'node server.js' },
  ];

  async connect(): Promise<boolean> {
    this.status.connected = true;
    return true;
  }

  async disconnect(): Promise<void> {
    this.status.connected = false;
  }

  getStatus(): RuntimeStatus {
    return { ...this.status };
  }

  async createSession(): Promise<string> {
    return 'wasm-session-' + Math.random().toString(36).substring(2, 9);
  }

  async executeCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    const activeDir = cwd || this.currentDir;
    const trimmed = command.trim();
    if (!trimmed) return { stdout: '', stderr: '', exitCode: 0 };

    const parts = trimmed.split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    try {
      switch (cmd) {
        case 'pwd':
          return { stdout: activeDir + '\n', stderr: '', exitCode: 0 };

        case 'ls': {
          const target = args[0] ? this.resolvePath(activeDir, args[0]) : activeDir;
          const items = Object.values(this.files).filter(f => {
            if (f.path === target) return false;
            const parent = f.path.substring(0, f.path.lastIndexOf('/')) || '/';
            return parent === target || (target === '/' && f.path.split('/').length === 2);
          });
          const output = items.map(i => i.name + (i.isDirectory ? '/' : '')).join('  ');
          return { stdout: output + (output ? '\n' : ''), stderr: '', exitCode: 0 };
        }

        case 'cd': {
          if (!args[0] || args[0] === '~') {
            this.currentDir = '/home/user';
            return { stdout: '', stderr: '', exitCode: 0 };
          }
          const target = this.resolvePath(activeDir, args[0]);
          if (this.files[target] && this.files[target].isDirectory) {
            this.currentDir = target;
            return { stdout: '', stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `bash: cd: ${args[0]}: No such file or directory\n`, exitCode: 1 };
        }

        case 'cat': {
          if (!args[0]) return { stdout: '', stderr: 'cat: missing file operand\n', exitCode: 1 };
          const target = this.resolvePath(activeDir, args[0]);
          const file = this.files[target];
          if (file && !file.isDirectory) {
            return { stdout: file.content || '', stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `cat: ${args[0]}: No such file or directory\n`, exitCode: 1 };
        }

        case 'echo': {
          const text = args.join(' ');
          // Handle simple redirection > or >>
          const redirectIdx = args.indexOf('>');
          if (redirectIdx !== -1 && args[redirectIdx + 1]) {
            const content = args.slice(0, redirectIdx).join(' ');
            const filePath = this.resolvePath(activeDir, args[redirectIdx + 1]);
            this.files[filePath] = {
              path: filePath,
              name: filePath.split('/').pop() || 'file',
              isDirectory: false,
              content: content + '\n',
              size: content.length + 1,
              updatedAt: Date.now(),
              permissions: '-rw-r--r--',
            };
            return { stdout: '', stderr: '', exitCode: 0 };
          }
          return { stdout: text + '\n', stderr: '', exitCode: 0 };
        }

        case 'mkdir': {
          if (!args[0]) return { stdout: '', stderr: 'mkdir: missing operand\n', exitCode: 1 };
          const target = this.resolvePath(activeDir, args[0]);
          this.files[target] = {
            path: target,
            name: target.split('/').pop() || 'dir',
            isDirectory: true,
            size: 4096,
            updatedAt: Date.now(),
            permissions: 'drwxr-xr-x',
          };
          return { stdout: '', stderr: '', exitCode: 0 };
        }

        case 'touch': {
          if (!args[0]) return { stdout: '', stderr: 'touch: missing file operand\n', exitCode: 1 };
          const target = this.resolvePath(activeDir, args[0]);
          if (!this.files[target]) {
            this.files[target] = {
              path: target,
              name: target.split('/').pop() || 'file',
              isDirectory: false,
              content: '',
              size: 0,
              updatedAt: Date.now(),
              permissions: '-rw-r--r--',
            };
          }
          return { stdout: '', stderr: '', exitCode: 0 };
        }

        case 'rm': {
          if (!args[0]) return { stdout: '', stderr: 'rm: missing operand\n', exitCode: 1 };
          const target = this.resolvePath(activeDir, args[args.length - 1]);
          if (this.files[target]) {
            delete this.files[target];
            return { stdout: '', stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `rm: cannot remove '${args[0]}': No such file or directory\n`, exitCode: 1 };
        }

        case 'python':
        case 'python3': {
          if (!args[0]) {
            return { stdout: 'Python 3.10.12 (main, Nov 20 2023, 15:14:05) [GCC 11.4.0] on linux\nType "help", "copyright", "credits" or "license" for more information.\n', stderr: '', exitCode: 0 };
          }
          const target = this.resolvePath(activeDir, args[0]);
          const file = this.files[target];
          if (file && file.content) {
            // Simple python simulation for print statements
            let out = '';
            const lines = file.content.split('\n');
            for (const l of lines) {
              if (l.startsWith('print(')) {
                try {
                  const evalStr = l.substring(6, l.lastIndexOf(')'));
                  // evaluate basic string or f-string
                  if (evalStr.startsWith('"') && evalStr.endsWith('"')) {
                    out += evalStr.slice(1, -1) + '\n';
                  } else if (evalStr.includes('sys.version')) {
                    out += 'Python 3.10.12 (wasm-runtime)\n';
                  } else {
                    out += evalStr + '\n';
                  }
                } catch {
                  out += '[Python execution output]\n';
                }
              }
            }
            return { stdout: out, stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `python3: can't open file '${args[0]}': [Errno 2] No such file or directory\n`, exitCode: 1 };
        }

        case 'node': {
          if (!args[0]) {
            return { stdout: 'Welcome to Node.js v18.16.0.\nType ".help" for more information.\n', stderr: '', exitCode: 0 };
          }
          const target = this.resolvePath(activeDir, args[0]);
          const file = this.files[target];
          if (file && file.content) {
            let out = '';
            if (file.content.includes('console.log')) {
              out += 'Executed Node.js script successfully.\n';
            }
            return { stdout: out, stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `internal/modules/cjs/loader.js:960\n    throw err;\n    ^ Error: Cannot find module '${args[0]}'\n`, exitCode: 1 };
        }

        case 'uname':
          return { stdout: 'Linux linuxbox-wasm 5.15.0-wasm-generic x86_64 GNU/Linux\n', stderr: '', exitCode: 0 };

        case 'neofetch':
          return {
            stdout: `
       /\\        user@linuxbox-wasm
      /  \\       ------------------
     /\\   \\      OS: Ubuntu 22.04.3 LTS (WebAssembly Sandbox)
    /      \\     Host: LINUX BOX PWA Runtime v1.0
   /   ,,   \\    Kernel: 5.15.0-wasm-generic
  /   |  |   -*    Uptime: 4 hours, 20 mins
 /_-''    ''-_\\    Shell: bash 5.1.16
                 CPU: Virtual WASM Core @ 2.4GHz
                 Memory: 128MB / 512MB
`,
            stderr: '',
            exitCode: 0,
          };

        case 'top':
        case 'ps': {
          const list = this.processes.map(p => `${p.pid}\t${p.user}\t${p.cpu}%\t${p.memory}MB\t${p.command}`).join('\n');
          return { stdout: `PID\tUSER\tCPU\tMEM\tCOMMAND\n${list}\n`, stderr: '', exitCode: 0 };
        }

        case 'kill': {
          if (!args[0]) return { stdout: '', stderr: 'kill: usage: kill [-s sigspec] pid\n', exitCode: 1 };
          const pid = parseInt(args[0], 10);
          const idx = this.processes.findIndex(p => p.pid === pid);
          if (idx !== -1) {
            this.processes.splice(idx, 1);
            return { stdout: '', stderr: '', exitCode: 0 };
          }
          return { stdout: '', stderr: `kill: (${pid}) - No such process\n`, exitCode: 1 };
        }

        case 'ping': {
          const host = args[0] || '127.0.0.1';
          return {
            stdout: `PING ${host} (${host}) 56(84) bytes of data.\n64 bytes from ${host}: icmp_seq=1 ttl=64 time=1.24 ms\n64 bytes from ${host}: icmp_seq=2 ttl=64 time=0.98 ms\n\n--- ${host} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1002ms\n`,
            stderr: '',
            exitCode: 0,
          };
        }

        case 'apt': {
          const sub = args[0];
          const pkg = args[1] || 'package';
          if (sub === 'install') {
            return { stdout: `Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nThe following NEW packages will be installed:\n  ${pkg}\n0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.\nSetting up ${pkg} (2.4.1-1) ...\n`, stderr: '', exitCode: 0 };
          }
          return { stdout: `apt 2.4.9 (amd64)\nUsage: apt install <package>\n`, stderr: '', exitCode: 0 };
        }

        case 'clear':
          return { stdout: '\x1b[2J\x1b[H', stderr: '', exitCode: 0 };

        case 'help':
          return {
            stdout: `LINUX BOX WebAssembly Terminal Commands:\n  ls, cd, pwd          - Directory navigation\n  cat, touch, rm, mkdir - File operations\n  echo [text] > [file] - Write files\n  python3 [file]       - Execute Python script\n  node [file]          - Execute Node.js script\n  neofetch             - System banner\n  ps, top, kill        - Process management\n  ping [host]          - Network test\n  apt install [pkg]    - Package manager\n  clear                - Clear terminal\n`,
            stderr: '',
            exitCode: 0,
          };

        default:
          return { stdout: '', stderr: `bash: ${cmd}: command not found. Type "help" for available commands.\n`, exitCode: 127 };
      }
    } catch (e: any) {
      return { stdout: '', stderr: `error: ${e.message}\n`, exitCode: 1 };
    }
  }

  streamOutput(_callback: (chunk: string) => void): void {
    // For WebAssembly, output is returned immediately via executeCommand.
  }

  async terminateSession(_sessionId: string): Promise<void> {
    // No-op for wasm
  }

  async listFiles(path: string): Promise<VirtualFile[]> {
    const target = path || '/home/user';
    return Object.values(this.files).filter(f => {
      const parent = f.path.substring(0, f.path.lastIndexOf('/')) || '/';
      return parent === target || f.path === target;
    });
  }

  async readFile(path: string): Promise<string> {
    const file = this.files[path];
    if (file && !file.isDirectory) {
      return file.content || '';
    }
    throw new Error(`File not found: ${path}`);
  }

  async writeFile(path: string, content: string): Promise<void> {
    const name = path.split('/').pop() || 'file';
    this.files[path] = {
      path,
      name,
      isDirectory: false,
      content,
      size: content.length,
      updatedAt: Date.now(),
      permissions: '-rw-r--r--',
    };
  }

  async deleteFile(path: string): Promise<void> {
    if (this.files[path]) {
      delete this.files[path];
    }
  }

  async getProcesses(): Promise<ProcessItem[]> {
    return [...this.processes];
  }

  async killProcess(pid: number): Promise<boolean> {
    const idx = this.processes.findIndex(p => p.pid === pid);
    if (idx !== -1) {
      this.processes.splice(idx, 1);
      return true;
    }
    return false;
  }

  async getSystemInfo(): Promise<Record<string, string>> {
    return {
      'OS': 'Ubuntu 22.04.3 LTS (WebAssembly Container)',
      'Kernel': '5.15.0-wasm-generic',
      'Architecture': 'wasm32 / x86_64',
      'Uptime': '4 hours, 20 minutes',
      'Memory': '128 MB / 512 MB (25%)',
      'Storage': '4.2 GB / 32 GB (13% used)',
      'Runtime Mode': 'Browser WebAssembly Sandbox',
    };
  }

  private resolvePath(cwd: string, target: string): string {
    if (target.startsWith('/')) return target;
    const cleanCwd = cwd.endsWith('/') ? cwd.slice(0, -1) : cwd;
    if (target.startsWith('./')) target = target.slice(2);
    if (target === '..') {
      const idx = cleanCwd.lastIndexOf('/');
      return idx <= 0 ? '/' : cleanCwd.substring(0, idx);
    }
    return `${cleanCwd === '/' ? '' : cleanCwd}/${target}`;
  }
}
