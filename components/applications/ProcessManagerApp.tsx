'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Cpu, Trash2, RefreshCw } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { ProcessItem } from '@/types/linux';

interface ProcessManagerAppProps {
  runtime: IRuntimeAdapter;
}

export const ProcessManagerApp: React.FC<ProcessManagerAppProps> = ({ runtime }) => {
  const [processes, setProcesses] = useState<ProcessItem[]>([]);

  const loadProcesses = useCallback(async () => {
    const list = await runtime.getProcesses();
    setProcesses(list);
  }, [runtime]);

  useEffect(() => {
    let active = true;
    runtime.getProcesses().then(list => {
      if (active) setProcesses(list);
    }).catch(console.error);
    return () => { active = false; };
  }, [runtime]);

  const handleKill = async (pid: number) => {
    await runtime.killProcess(pid);
    loadProcesses();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 select-none">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-200">Sandbox Process Manager</h2>
        </div>
        <button
          onClick={loadProcesses}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition"
          title="Refresh"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
            <tr>
              <th className="p-3">PID</th>
              <th className="p-3">Name</th>
              <th className="p-3">User</th>
              <th className="p-3">CPU</th>
              <th className="p-3">Memory</th>
              <th className="p-3">Command</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {processes.map(p => (
              <tr key={p.pid} className="hover:bg-slate-950/40 transition">
                <td className="p-3 text-blue-400">{p.pid}</td>
                <td className="p-3 font-sans font-semibold text-slate-200">{p.name}</td>
                <td className="p-3 text-slate-400">{p.user}</td>
                <td className="p-3 text-emerald-400">{p.cpu}%</td>
                <td className="p-3 text-purple-400">{p.memory} MB</td>
                <td className="p-3 text-slate-300 truncate max-w-xs">{p.command}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleKill(p.pid)}
                    className="p-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition"
                    title="Terminate Process"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
