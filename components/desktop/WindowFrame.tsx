'use client';

import React, { useState, useRef } from 'react';
import { Minus, Square, X, Maximize2 } from 'lucide-react';
import { AppWindowConfig } from '@/types/linux';
import { useIsMobile } from '@/hooks/use-mobile';

interface WindowFrameProps {
  window: AppWindowConfig;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onFocus: (id: string) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  window,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  children,
}) => {
  const isMobile = useIsMobile();
  const [position, setPosition] = useState(window.position);
  const dragRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
  });

  if (window.isMinimized) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    onFocus(window.id);
    if (window.isMaximized || isMobile) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
    };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - dragRef.current.startX;
      const dy = moveEvent.clientY - dragRef.current.startY;
      setPosition({
        x: Math.max(0, dragRef.current.initialX + dx),
        y: Math.max(48, dragRef.current.initialY + dy),
      });
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const isFull = window.isMaximized || isMobile;

  return (
    <div
      onClick={() => onFocus(window.id)}
      style={
        isFull
          ? { top: '48px', left: 0, width: '100vw', height: 'calc(100vh - 48px - 60px)', zIndex: window.zIndex }
          : { top: `${position.y}px`, left: `${position.x}px`, width: `${window.size.width}px`, height: `${window.size.height}px`, zIndex: window.zIndex }
      }
      className={`absolute flex flex-col bg-slate-900/95 backdrop-blur-md border border-slate-700/80 shadow-2xl overflow-hidden transition-all duration-150 ${
        isFull ? 'rounded-none border-none inset-x-0 bottom-[60px]' : 'rounded-xl'
      }`}
    >
      {/* Window Title Bar */}
      <div
        onMouseDown={handleMouseDown}
        className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800 cursor-grab active:cursor-grabbing select-none shrink-0"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-base">{window.icon}</span>
          <span className="text-xs font-semibold tracking-wide text-slate-200">{window.title}</span>
        </div>
        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
          {!isMobile && (
            <>
              <button
                onClick={() => onMinimize(window.id)}
                className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Minimize"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onMaximize(window.id)}
                className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Maximize"
              >
                {window.isMaximized ? <Square className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </>
          )}
          <button
            onClick={() => onClose(window.id)}
            className="p-1.5 rounded-md bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-900/50">
        {children}
      </div>
    </div>
  );
};
