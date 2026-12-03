'use client';

import React, { useState } from 'react';
import { HardDrive, Plus, Download, RotateCcw } from 'lucide-react';
import { WorkspaceSnapshot } from '@/types/linux';

export const SnapshotManagerApp: React.FC = () => {
  const [snapshots, setSnapshots] = useState<WorkspaceSnapshot[]>(() => [
    {
      id: 'snap-1',
      name: 'Initial Clean Ubuntu Environment',
      timestamp: Date.now() - 3600000 * 4,
      size: '14.2 MB',
      fileCount: 42,
      description: 'Baseline installation snapshot before package downloads.',
    },
    {
      id: 'snap-2',
      name: 'Python & Node Dev Setup',
      timestamp: Date.now() - 3600000,
      size: '38.6 MB',
      fileCount: 128,
      description: 'Includes active python scripts and node project dependencies.',
    },
  ]);

  const handleCreateSnapshot = () => {
    const newSnap: WorkspaceSnapshot = {
      id: 'snap-' + Math.random().toString(36).substring(2, 7),
      name: `Workspace Backup ${new Date().toLocaleDateString()}`,
      timestamp: Date.now(),
      size: '41.2 MB',
      fileCount: 135,
      description: 'Manual user backup snapshot.',
    };
    setSnapshots([newSnap, ...snapshots]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 select-none overflow-y-auto">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-orange-400" />
          <h2 className="text-sm font-bold text-slate-200">Workspace Snapshot & Backup Manager</h2>
        </div>
        <button
          onClick={handleCreateSnapshot}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Create Snapshot
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {snapshots.map(s => (
          <div key={s.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-200 mb-1">{s.name}</h3>
              <p className="text-xs text-slate-400 mb-2">{s.description}</p>
              <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
                <span>{new Date(s.timestamp).toLocaleString()}</span>
                <span>·</span>
                <span>{s.size}</span>
                <span>·</span>
                <span>{s.fileCount} files</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => alert(`Restored snapshot: ${s.name}`)}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs transition"
                title="Restore"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore
              </button>
              <button
                onClick={() => alert(`Exported snapshot backup: ${s.name}.json`)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition"
                title="Download JSON Backup"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
