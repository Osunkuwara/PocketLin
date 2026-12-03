'use client';

import React, { useState } from 'react';
import { Smartphone, Terminal, CheckCircle2, Copy, ShieldCheck } from 'lucide-react';

export const AndroidSetupApp: React.FC = () => {
  const [copied, setCopied] = useState<string | null>(null);

  const scripts = [
    {
      name: 'install.sh',
      title: '1. Initial Termux Bootstrap & proot-distro Setup',
      code: `#!/data/data/com.termux/files/usr/bin/bash
echo "[*] Updating Termux repositories..."
pkg update -y && pkg upgrade -y
pkg install proot-distro curl wget nodejs -y
echo "[*] Installing Ubuntu LTS via proot-distro..."
proot-distro install ubuntu
echo "[*] Installation completed successfully!"`,
    },
    {
      name: 'setup-ubuntu.sh',
      title: '2. Ubuntu Userland & XFCE Desktop Configuration',
      code: `#!/data/data/com.termux/files/usr/bin/bash
proot-distro login ubuntu --shared-tmp -- /bin/bash -c "
  apt update && apt upgrade -y
  apt install xfce4 xfce4-goodies termux-x11-packages -y
  echo '[*] XFCE Desktop installed successfully!'
"`,
    },
    {
      name: 'start-bridge.sh',
      title: '3. Start Local Secure Node.js Bridge (127.0.0.1:8080)',
      code: `#!/data/data/com.termux/files/usr/bin/bash
export AUTH_TOKEN="$(openssl rand -hex 32)"
echo "Generated Secure Token: $AUTH_TOKEN"
echo "$AUTH_TOKEN" > ~/.linuxbox_token
node -e '
const http = require("http");
const token = process.env.AUTH_TOKEN;
const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  if (req.method === "OPTIONS") { res.writeHead(200); res.end(); return; }
  const auth = req.headers["authorization"];
  if (!auth || auth !== \`Bearer \${token}\`) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "online", architecture: "aarch64" }));
});
server.listen(8080, "127.0.0.1", () => console.log("Linux Box Secure Bridge active on 127.0.0.1:8080"));
'`,
    },
  ];

  const handleCopy = (name: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(name);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 select-none overflow-y-auto">
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-800">
        <Smartphone className="w-5 h-5 text-green-400" />
        <h2 className="text-sm font-bold text-slate-200">Android Termux & Ubuntu Installation Guide</h2>
      </div>

      <p className="text-xs text-slate-400 mb-6 leading-relaxed">
        LINUX BOX runs natively on Android smartphones using Termux, proot-distro Ubuntu, and Termux:X11 without requiring root access. Copy and run the scripts below in your Termux terminal app.
      </p>

      <div className="flex flex-col gap-4">
        {scripts.map(s => (
          <div key={s.name} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-200">{s.title}</h3>
              <button
                onClick={() => handleCopy(s.name, s.code)}
                className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition"
              >
                {copied === s.name ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === s.name ? 'Copied!' : 'Copy Script'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-slate-900 text-[11px] font-mono text-green-300 overflow-x-auto whitespace-pre-wrap">{s.code}</pre>
          </div>
        ))}
      </div>
    </div>
  );
};
