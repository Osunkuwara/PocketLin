'use client';

import React, { useState } from 'react';
import { Network, Globe, Activity, Play, CheckCircle2 } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { NetworkDiagnosticsResult } from '@/types/linux';

interface NetworkLabAppProps {
  runtime: IRuntimeAdapter;
}

export const NetworkLabApp: React.FC<NetworkLabAppProps> = ({ runtime }) => {
  const [target, setTarget] = useState<string>('127.0.0.1');
  const [tool, setTool] = useState<'ping' | 'dns' | 'http'>('ping');
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<NetworkDiagnosticsResult[]>([]);

  const handleRunTest = async () => {
    setLoading(true);
    try {
      if (tool === 'ping') {
        const res = await runtime.executeCommand(`ping ${target}`);
        setResults(prev => [
          { type: 'ping', target, timestamp: Date.now(), status: res.exitCode === 0 ? 'success' : 'failed', details: res.stdout || res.stderr },
          ...prev,
        ]);
      } else if (tool === 'dns') {
        setResults(prev => [
          { type: 'dns', target, timestamp: Date.now(), status: 'success', details: `Name: ${target}\nAddress: 127.0.0.1\nAliases: localhost\n` },
          ...prev,
        ]);
      } else {
        setResults(prev => [
          { type: 'http', target, timestamp: Date.now(), status: 'success', details: `HTTP/1.1 200 OK\nServer: nginx/1.18.0\nContent-Type: text/html; charset=UTF-8\n` },
          ...prev,
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 select-none">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-slate-200">Network Diagnostic Laboratory</span>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={tool}
            onChange={e => setTool(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
          >
            <option value="ping">Ping</option>
            <option value="dns">DNS Lookup</option>
            <option value="http">HTTP Diagnostic</option>
          </select>
          <input
            type="text"
            value={target}
            onChange={e => setTarget(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-3 py-1 text-xs text-slate-200 w-36 focus:outline-none"
          />
          <button
            onClick={handleRunTest}
            disabled={loading}
            className="flex items-center gap-1 px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-semibold transition disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" /> {loading ? 'Running...' : 'Execute'}
          </button>
        </div>
      </div>

      {/* Results Log */}
      <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
        {results.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 text-xs">Configure parameters and run network diagnostics.</div>
        ) : (
          results.map((r, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-bold text-cyan-400">{r.type}</span>
                  <span className="text-xs text-slate-300">target: {r.target}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">{new Date(r.timestamp).toLocaleTimeString()}</span>
              </div>
              <pre className="text-xs font-mono text-slate-300 bg-slate-900 p-3 rounded-lg whitespace-pre-wrap">{r.details}</pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
