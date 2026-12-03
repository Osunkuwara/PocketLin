'use client';

import React, { useEffect, useState } from 'react';
import { Activity, Cpu, HardDrive, MemoryStick } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { RuntimeStatus } from '@/types/linux';

interface SystemMonitorAppProps {
  runtime: IRuntimeAdapter;
}

export const SystemMonitorApp: React.FC<SystemMonitorAppProps> = ({ runtime }) => {
  const [status, setStatus] = useState<RuntimeStatus>(runtime.getStatus());
  const [sysInfo, setSysInfo] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchInfo = async () => {
      const info = await runtime.getSystemInfo();
      setSysInfo(info);
      setStatus(runtime.getStatus());
    };
    fetchInfo();
    const interval = setInterval(fetchInfo, 3000);
    return () => clearInterval(interval);
  }, [runtime]);

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 overflow-y-auto select-none">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
        <Activity className="w-5 h-5 text-rose-400" />
        <h2 className="text-sm font-bold text-slate-200">System Monitor & Telemetry</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400">CPU Usage</p>
            <p className="text-lg font-bold text-slate-100">{status.cpuUsage}%</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
            <MemoryStick className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Memory Used</p>
            <p className="text-lg font-bold text-slate-100">{status.memoryUsed} MB / {status.memoryTotal} MB</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-500/10 text-purple-400">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400">Architecture</p>
            <p className="text-lg font-bold text-slate-100">{status.architecture}</p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">System Specifications</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(sysInfo).map(([k, v]) => (
            <div key={k} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
              <span className="text-slate-400">{k}</span>
              <span className="font-mono text-slate-200">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
