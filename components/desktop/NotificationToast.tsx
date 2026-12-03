'use client';

import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { NotificationMessage } from '@/types/linux';

interface NotificationToastProps {
  notifications: NotificationMessage[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ notifications, onDismiss }) => {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map(n => {
        const icons = {
          success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
          warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
          error: <XCircle className="w-4 h-4 text-rose-400 shrink-0" />,
          info: <Info className="w-4 h-4 text-blue-400 shrink-0" />,
        };

        const bgColors = {
          success: 'bg-slate-900/95 border-emerald-500/40 text-slate-100',
          warning: 'bg-slate-900/95 border-amber-500/40 text-slate-100',
          error: 'bg-slate-900/95 border-rose-500/40 text-slate-100',
          info: 'bg-slate-900/95 border-blue-500/40 text-slate-100',
        };

        return (
          <div
            key={n.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md shadow-2xl transition-all animate-in fade-in slide-in-from-bottom-3 ${bgColors[n.type]}`}
          >
            {icons[n.type]}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-slate-200">{n.title}</h4>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
            </div>
            <button
              onClick={() => onDismiss(n.id)}
              className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
