'use client';

import React, { useState } from 'react';
import { Package, Search, Download, CheckCircle2, RefreshCw } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { PackageItem } from '@/types/linux';

interface PackageCenterAppProps {
  runtime: IRuntimeAdapter;
}

export const PackageCenterApp: React.FC<PackageCenterAppProps> = ({ runtime }) => {
  const [query, setQuery] = useState('');
  const [packages, setPackages] = useState<PackageItem[]>([
    { id: 'python3', name: 'python3', version: '3.10.12', description: 'Interactive high-level object-oriented language', category: 'development', size: '48.2 MB', installed: true },
    { id: 'nodejs', name: 'nodejs', version: '18.16.0', description: 'Node.js event-based server-side JavaScript engine', category: 'development', size: '24.1 MB', installed: true },
    { id: 'git', name: 'git', version: '2.34.1', description: 'Fast, scalable, distributed revision control system', category: 'utils', size: '12.5 MB', installed: true },
    { id: 'htop', name: 'htop', version: '3.0.5', description: 'Interactive process viewer and system monitor', category: 'admin', size: '1.2 MB', installed: false },
    { id: 'nginx', name: 'nginx', version: '1.18.0', description: 'High-performance HTTP server and reverse proxy', category: 'web', size: '3.8 MB', installed: false },
    { id: 'build-essential', name: 'build-essential', version: '12.9', description: 'Informational list of essential GNU/Linux compilation packages', category: 'development', size: '5.4 KB', installed: false },
  ]);
  const [installOutput, setInstallOutput] = useState<string>('');

  const filtered = packages.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase()));

  const handleInstall = async (pkg: PackageItem) => {
    setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, installing: true } : p));
    const res = await runtime.executeCommand(`apt install ${pkg.name}`);
    setInstallOutput(res.stdout || res.stderr);
    setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, installing: false, installed: true } : p));
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 select-none">
      {/* Header & Search */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-slate-200">Package Center (APT Repository)</span>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search packages..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Package List */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map(pkg => (
              <div key={pkg.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-200">{pkg.name}</span>
                    <span className="text-[10px] font-mono text-slate-500">v{pkg.version} · {pkg.size}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">{pkg.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                  <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-400 font-semibold">{pkg.category}</span>
                  {pkg.installed ? (
                    <div className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Installed
                    </div>
                  ) : (
                    <button
                      onClick={() => handleInstall(pkg)}
                      disabled={pkg.installing}
                      className="flex items-center gap-1 px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-semibold transition disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" /> {pkg.installing ? 'Installing...' : 'Install'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Output console */}
        <div className="w-80 bg-slate-950 border-l border-slate-800 p-4 hidden lg:flex flex-col">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">APT Log Output</span>
          <pre className="flex-1 bg-slate-900 p-3 rounded-lg text-[11px] font-mono text-purple-300 overflow-y-auto whitespace-pre-wrap">
            {installOutput || 'Select a package to install or update.'}
          </pre>
        </div>
      </div>
    </div>
  );
};
