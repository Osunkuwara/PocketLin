'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { DesktopHeader } from '@/components/desktop/DesktopHeader';
import { DesktopDock } from '@/components/desktop/DesktopDock';
import { WindowFrame } from '@/components/desktop/WindowFrame';
import { NotificationToast } from '@/components/desktop/NotificationToast';

import { FileManagerApp } from '@/components/applications/FileManagerApp';
import { CodeStudioApp } from '@/components/applications/CodeStudioApp';
import { PackageCenterApp } from '@/components/applications/PackageCenterApp';
import { NetworkLabApp } from '@/components/applications/NetworkLabApp';
import { SystemMonitorApp } from '@/components/applications/SystemMonitorApp';
import { ProcessManagerApp } from '@/components/applications/ProcessManagerApp';
import { SnapshotManagerApp } from '@/components/applications/SnapshotManagerApp';
import { AndroidSetupApp } from '@/components/applications/AndroidSetupApp';
import { SettingsApp } from '@/components/applications/SettingsApp';

import { WasmRuntimeAdapter } from '@/runtimes/WasmRuntimeAdapter';
import { AndroidBridgeAdapter } from '@/runtimes/AndroidBridgeAdapter';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { AppWindowConfig, NotificationMessage, RuntimeType, Workspace } from '@/types/linux';

const TerminalAppDynamic = dynamic(
  () => import('@/components/applications/TerminalApp').then(mod => mod.TerminalApp),
  { ssr: false }
);

export default function LinuxBoxDesktop() {
  const [isMounted, setIsMounted] = useState(false);
  const [runtimeType, setRuntimeType] = useState<RuntimeType>('wasm');
  const [runtime, setRuntime] = useState<IRuntimeAdapter>(() => new WasmRuntimeAdapter());
  const [runtimeStatus, setRuntimeStatus] = useState(() => runtime.getStatus());

  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => [
    { id: 'ws-1', name: 'Default Laboratory', runtime: 'wasm', createdAt: 1700000000000, files: {}, snapshots: [], environment: {} },
    { id: 'ws-2', name: 'Web Dev Sandbox', runtime: 'wasm', createdAt: 1700000000000, files: {}, snapshots: [], environment: {} },
  ]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>('ws-1');

  const [windows, setWindows] = useState<AppWindowConfig[]>([
    {
      id: 'terminal',
      title: 'Terminal',
      icon: '💻',
      component: 'terminal',
      isOpen: true,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10,
      position: { x: 80, y: 80 },
      size: { width: 720, height: 440 },
    },
  ]);

  const [notifications, setNotifications] = useState<NotificationMessage[]>(() => [
    {
      id: 'notif-1',
      title: 'LINUX BOX Ready',
      message: 'WebAssembly Linux Sandbox initialized successfully.',
      type: 'success',
      timestamp: 1700000000000,
    },
  ]);

  const [showOnboarding, setShowOnboarding] = useState<boolean>(true);

  useEffect(() => {
    queueMicrotask(() => setIsMounted(true));
  }, []);

  // Switch runtime
  const handleSwitchRuntime = async (type: RuntimeType) => {
    setRuntimeType(type);
    let newAdapter: IRuntimeAdapter;
    if (type === 'android') {
      newAdapter = new AndroidBridgeAdapter();
    } else {
      newAdapter = new WasmRuntimeAdapter();
    }
    await newAdapter.connect();
    setRuntime(newAdapter);
    setRuntimeStatus(newAdapter.getStatus());

    addNotification({
      title: 'Runtime Switched',
      message: `Active environment switched to ${type === 'android' ? 'Android Termux' : 'Browser WebAssembly'}.`,
      type: 'info',
    });
  };

  const addNotification = (n: Omit<NotificationMessage, 'id' | 'timestamp'>) => {
    const newMsg: NotificationMessage = { ...n, id: 'n-' + Math.random().toString(36).substring(2, 7), timestamp: Date.now() };
    setNotifications(prev => [newMsg, ...prev].slice(0, 5));
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const openApp = (appId: string) => {
    const titles: Record<string, { title: string; icon: string }> = {
      terminal: { title: 'Terminal', icon: '💻' },
      files: { title: 'File Manager', icon: '📁' },
      code: { title: 'Code Studio', icon: '⚡' },
      packages: { title: 'Package Center', icon: '📦' },
      network: { title: 'Network Lab', icon: '🌐' },
      monitor: { title: 'System Monitor', icon: '📊' },
      processes: { title: 'Process Manager', icon: '⚙️' },
      snapshots: { title: 'Snapshot Manager', icon: '💾' },
      android: { title: 'Android Termux Setup', icon: '📱' },
      settings: { title: 'Settings', icon: '⚙️' },
    };

    const existing = windows.find(w => w.id === appId);
    if (existing) {
      setWindows(prev =>
        prev.map(w => (w.id === appId ? { ...w, isOpen: true, isMinimized: false, zIndex: Math.max(...prev.map(x => x.zIndex)) + 1 } : w))
      );
    } else {
      const info = titles[appId] || { title: appId, icon: '🪟' };
      const newWin: AppWindowConfig = {
        id: appId,
        title: info.title,
        icon: info.icon,
        component: appId,
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        zIndex: Math.max(0, ...windows.map(w => w.zIndex)) + 1,
        position: { x: 100 + windows.length * 30, y: 90 + windows.length * 25 },
        size: { width: appId === 'terminal' ? 720 : 680, height: 440 },
      };
      setWindows([...windows, newWin]);
    }
  };

  const closeWindow = (id: string) => {
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isOpen: false } : w)));
  };

  const minimizeWindow = (id: string) => {
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isMinimized: true } : w)));
  };

  const maximizeWindow = (id: string) => {
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isMaximized: !w.isMaximized } : w)));
  };

  const focusWindow = (id: string) => {
    const maxZ = Math.max(0, ...windows.map(w => w.zIndex));
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, zIndex: maxZ + 1 } : w)));
  };

  const renderWindowContent = (component: string) => {
    switch (component) {
      case 'terminal':
        return <TerminalAppDynamic runtime={runtime} />;
      case 'files':
        return <FileManagerApp runtime={runtime} />;
      case 'code':
        return <CodeStudioApp runtime={runtime} />;
      case 'packages':
        return <PackageCenterApp runtime={runtime} />;
      case 'network':
        return <NetworkLabApp runtime={runtime} />;
      case 'monitor':
        return <SystemMonitorApp runtime={runtime} />;
      case 'processes':
        return <ProcessManagerApp runtime={runtime} />;
      case 'snapshots':
        return <SnapshotManagerApp />;
      case 'android':
        return <AndroidSetupApp />;
      case 'settings':
        return <SettingsApp currentRuntime={runtimeType} onSwitchRuntime={handleSwitchRuntime} />;
      default:
        return <div className="p-4 text-xs text-slate-400">Application not found</div>;
    }
  };

  if (!isMounted) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-400 text-xs">
        Loading LINUX BOX Environment...
      </main>
    );
  }

  return (
    <main className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden relative select-none">
      {/* Top Bar */}
      <DesktopHeader
        runtimeStatus={runtimeStatus}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSelectWorkspace={id => setActiveWorkspaceId(id)}
        onOpenApp={openApp}
      />

      {/* Desktop Workspace Area */}
      <div className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-[#050811]">
        {/* Subtle grid watermark */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

        {/* Windows */}
        {windows.map(
          w =>
            w.isOpen && (
              <WindowFrame
                key={w.id}
                window={w}
                onClose={closeWindow}
                onMinimize={minimizeWindow}
                onMaximize={maximizeWindow}
                onFocus={focusWindow}
              >
                {renderWindowContent(w.component)}
              </WindowFrame>
            )
        )}

        {/* Dock */}
        <DesktopDock
          onOpenApp={openApp}
          openWindows={windows.filter(w => w.isOpen && !w.isMinimized).map(w => w.id)}
        />
      </div>

      {/* Notifications */}
      <NotificationToast notifications={notifications} onDismiss={dismissNotification} />

      {/* Onboarding Welcome Modal */}
      {showOnboarding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl shadow-lg">
                🐧
              </div>
              <div>
                <h2 className="text-base font-bold">Welcome to LINUX BOX</h2>
                <p className="text-xs text-slate-400">Pocket-Sized Linux Laboratory & Hybrid Desktop</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              LINUX BOX provides a fully functional, mobile-first Linux environment combining a browser WebAssembly sandbox and an authenticated bridge to Android Termux Ubuntu.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-xs font-bold text-blue-400 mb-1">Browser WebAssembly</div>
                <p className="text-[11px] text-slate-400">Run terminal commands, Python, and Node instantly in browser.</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-xs font-bold text-green-400 mb-1">Android Termux</div>
                <p className="text-[11px] text-slate-400">Bootstrap Ubuntu and XFCE desktop without rooting your phone.</p>
              </div>
            </div>

            <button
              onClick={() => setShowOnboarding(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg transition"
            >
              Launch Linux Workbench
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
