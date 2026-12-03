'use client';

import React, { useState } from 'react';
import { Settings, ShieldCheck, Cpu, HardDrive } from 'lucide-react';
import { RuntimeType } from '@/types/linux';

interface SettingsAppProps {
  currentRuntime: RuntimeType;
  onSwitchRuntime: (runtime: RuntimeType) => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({ currentRuntime, onSwitchRuntime }) => {
  const [bridgeUrl, setBridgeUrl] = useState('http://127.0.0.1:8080');
  const [authToken, setAuthToken] = useState('sec_token_99887766554321');

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 select-none overflow-y-auto">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
        <Settings className="w-5 h-5 text-slate-300" />
        <h2 className="text-sm font-bold text-slate-200">LINUX BOX System Settings</h2>
      </div>

      <div className="flex flex-col gap-6 max-w-xl">
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Linux Runtime Selection</h3>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              onClick={() => onSwitchRuntime('wasm')}
              className={`p-3 rounded-xl border text-left transition ${
                currentRuntime === 'wasm' ? 'bg-blue-600/20 border-blue-500 text-blue-300 font-semibold' : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <div className="text-xs font-bold mb-1">Browser WebAssembly</div>
              <p className="text-[10px] text-slate-400">Runs locally inside browser Web Worker & OPFS without external setup.</p>
            </button>

            <button
              onClick={() => onSwitchRuntime('android')}
              className={`p-3 rounded-xl border text-left transition ${
                currentRuntime === 'android' ? 'bg-green-600/20 border-green-500 text-green-300 font-semibold' : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <div className="text-xs font-bold mb-1">Android Termux Bridge</div>
              <p className="text-[10px] text-slate-400">Connects securely to local Android Termux Ubuntu environment.</p>
            </button>
          </div>

          {currentRuntime === 'android' && (
            <div className="flex flex-col gap-3 pt-3 border-t border-slate-800">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Bridge URL (127.0.0.1)</label>
                <input
                  type="text"
                  value={bridgeUrl}
                  onChange={e => setBridgeUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Secure Authentication Token</label>
                <input
                  type="password"
                  value={authToken}
                  onChange={e => setAuthToken(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Storage & Persistence</h3>
          <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
            <span>IndexedDB / OPFS Storage Used</span>
            <span className="font-mono text-blue-400">14.2 MB / 5.0 GB</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
            <div className="h-full bg-blue-500 w-[15%]" />
          </div>
        </div>
      </div>
    </div>
  );
};
