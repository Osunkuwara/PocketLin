'use client';

import React from 'react';
import { Terminal, FolderGit2, Code, Package, Network, Activity, Cpu, HardDrive, Settings, Smartphone } from 'lucide-react';

interface DesktopDockProps {
  onOpenApp: (appId: string) => void;
  openWindows: string[];
}

export const DesktopDock: React.FC<DesktopDockProps> = ({ onOpenApp, openWindows }) => {
  const dockApps = [
    { id: 'terminal', name: 'Terminal', icon: Terminal, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
    { id: 'files', name: 'File Manager', icon: FolderGit2, color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
    { id: 'code', name: 'Code Studio', icon: Code, color: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
    { id: 'packages', name: 'Package Center', icon: Package, color: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
    { id: 'network', name: 'Network Lab', icon: Network, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30' },
    { id: 'monitor', name: 'System Monitor', icon: Activity, color: 'text-rose-400 bg-rose-500/10 border-rose-500/30' },
    { id: 'processes', name: 'Process Manager', icon: Cpu, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30' },
    { id: 'snapshots', name: 'Snapshot Manager', icon: HardDrive, color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
    { id: 'android', name: 'Android Termux Setup', icon: Smartphone, color: 'text-green-400 bg-green-500/10 border-green-500/30' },
    { id: 'settings', name: 'Settings', icon: Settings, color: 'text-slate-300 bg-slate-500/10 border-slate-500/30' },
  ];

  return (
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-slate-800/80 shadow-2xl overflow-x-auto max-w-[96vw]">
      {dockApps.map(app => {
        const Icon = app.icon;
        const isOpen = openWindows.includes(app.id);

        return (
          <button
            key={app.id}
            onClick={() => onOpenApp(app.id)}
            className={`group relative p-2 sm:p-2.5 rounded-xl border transition-all duration-200 hover:scale-110 active:scale-95 shrink-0 ${app.color}`}
            title={app.name}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            {isOpen && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-400 shadow-sm" />
            )}
            {/* Tooltip */}
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[10px] font-medium text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl hidden sm:block">
              {app.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};
