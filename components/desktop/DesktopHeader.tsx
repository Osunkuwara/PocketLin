'use client';

import React, { useState, useEffect } from 'react';
import { Terminal, Cpu, Wifi, Battery, Layers, Globe, ShieldCheck } from 'lucide-react';
import { RuntimeStatus, Workspace } from '@/types/linux';
import { PWAInstallButton } from './PWAInstallButton';

interface DesktopHeaderProps {
  runtimeStatus: RuntimeStatus;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
  onOpenApp: (appId: string) => void;
}

export const DesktopHeader: React.FC<DesktopHeaderProps> = ({
  runtimeStatus,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
  onOpenApp,
}) => {
  const [time, setTime] = useState<string>('00:00');
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeWs = workspaces.find(w => w.id === activeWorkspaceId);

  return (
    <header className="h-12 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 flex items-center justify-between select-none z-40 shrink-0">
      {/* Left: Brand & Start Menu Trigger */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => onOpenApp('settings')}
          className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border border-blue-500/30 hover:border-blue-500/50 transition"
        >
          <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
            🐧
          </div>
          <span className="text-xs font-bold tracking-wider text-slate-100 hidden sm:inline">LINUX BOX</span>
        </button>

        {/* Workspace Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 transition"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-medium truncate max-w-[120px]">{activeWs?.name || 'Default Workspace'}</span>
          </button>

          {showWorkspaceMenu && (
            <div className="absolute top-full left-0 mt-1.5 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                Workspaces
              </div>
              {workspaces.map(ws => (
                <button
                  key={ws.id}
                  onClick={() => {
                    onSelectWorkspace(ws.id);
                    setShowWorkspaceMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                    ws.id === activeWorkspaceId ? 'text-blue-400 font-semibold bg-slate-800/50' : 'text-slate-300'
                  }`}
                >
                  <span className="truncate">{ws.name}</span>
                  <span className="text-[10px] uppercase text-slate-500">{ws.runtime}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Runtime Status Pill */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300">
        <span
          className={`w-2 h-2 rounded-full ${
            runtimeStatus.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
          }`}
        />
        <span className="font-medium">{runtimeStatus.name}</span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">{runtimeStatus.architecture}</span>
      </div>

      {/* Right: Telemetry, PWA Install & Clock */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-3 text-slate-400 text-xs">
          <div className="flex items-center gap-1" title={`CPU Usage: ${runtimeStatus.cpuUsage}%`}>
            <Cpu className="w-3.5 h-3.5 text-blue-400" />
            <span>{runtimeStatus.cpuUsage}%</span>
          </div>
          <div className="flex items-center gap-1" title="Network Online">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-center gap-1" title="Battery">
            <Battery className="w-3.5 h-3.5 text-slate-300" />
          </div>
        </div>

        <PWAInstallButton />

        <div className="text-xs font-mono font-semibold text-slate-200 px-2 py-1 rounded bg-slate-900 border border-slate-800" suppressHydrationWarning>
          {time}
        </div>
      </div>
    </header>
  );
};
