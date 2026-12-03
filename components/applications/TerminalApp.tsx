'use client';

import React, { useState, useRef, useEffect } from 'react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';

interface TerminalAppProps {
  runtime: IRuntimeAdapter;
}

interface HistoryItem {
  id: string;
  type: 'input' | 'output' | 'error' | 'system';
  text: string;
}

export const TerminalApp: React.FC<TerminalAppProps> = ({ runtime }) => {
  const [history, setHistory] = useState<HistoryItem[]>([
    { id: '1', type: 'system', text: 'LINUX BOX Terminal v1.0.0 (Native Secure Shell)' },
    { id: '2', type: 'system', text: 'Type "help" for available commands or execute any Linux shell instruction.' },
  ]);
  const [input, setInput] = useState<string>('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const trimmed = input.trim();
      if (!trimmed) return;

      if (trimmed === 'clear') {
        setHistory([]);
        setInput('');
        return;
      }

      const newHistory: HistoryItem[] = [
        ...history,
        { id: Math.random().toString(), type: 'input', text: `user@linuxbox:~$ ${trimmed}` },
      ];

      setHistory(newHistory);
      setCmdHistory(prev => [...prev, trimmed]);
      setHistoryIndex(-1);
      setInput('');

      try {
        const res = await runtime.executeCommand(trimmed);
        const outputItems: HistoryItem[] = [];
        if (res.stdout) {
          outputItems.push({ id: Math.random().toString(), type: 'output', text: res.stdout });
        }
        if (res.stderr) {
          outputItems.push({ id: Math.random().toString(), type: 'error', text: res.stderr });
        }
        setHistory(prev => [...prev, ...outputItems]);
      } catch (err: any) {
        setHistory(prev => [...prev, { id: Math.random().toString(), type: 'error', text: err.message + '\n' }]);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIndex = historyIndex < cmdHistory.length - 1 ? historyIndex + 1 : historyIndex;
      setHistoryIndex(nextIndex);
      setInput(cmdHistory[cmdHistory.length - 1 - nextIndex] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(cmdHistory[cmdHistory.length - 1 - nextIndex] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="w-full h-full p-4 bg-[#090d16] font-mono text-xs text-slate-200 overflow-y-auto flex flex-col cursor-text select-text"
    >
      <div className="flex-1 flex flex-col gap-1">
        {history.map(item => {
          let colorClass = 'text-slate-200';
          if (item.type === 'system') colorClass = 'text-blue-400 font-bold';
          if (item.type === 'input') colorClass = 'text-slate-100 font-semibold';
          if (item.type === 'error') colorClass = 'text-rose-400 whitespace-pre-wrap';
          if (item.type === 'output') colorClass = 'text-emerald-300 whitespace-pre-wrap';

          return (
            <div key={item.id} className={`${colorClass} leading-relaxed`}>
              {item.text}
            </div>
          );
        })}

        <div className="flex items-center gap-2 mt-1">
          <span className="text-blue-400 font-semibold shrink-0">user@linuxbox:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            className="flex-1 bg-transparent text-slate-100 focus:outline-none font-mono text-xs caret-blue-500"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
