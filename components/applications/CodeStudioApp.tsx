'use client';

import React, { useState, useEffect } from 'react';
import { Code, Play, Save, FolderTree, FileText, CheckCircle2 } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';

interface CodeStudioAppProps {
  runtime: IRuntimeAdapter;
}

export const CodeStudioApp: React.FC<CodeStudioAppProps> = ({ runtime }) => {
  const [activeFile, setActiveFile] = useState<string>('/home/user/script.py');
  const [fileContent, setFileContent] = useState<string>('import sys\nprint("Hello from Code Studio!")\n');
  const [output, setOutput] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);

  useEffect(() => {
    runtime.readFile(activeFile).then(c => setFileContent(c)).catch(() => {});
  }, [activeFile, runtime]);

  const handleSave = async () => {
    await runtime.writeFile(activeFile, fileContent);
    setOutput(prev => prev + `[Saved ${activeFile}]\n`);
  };

  const handleRun = async () => {
    setRunning(true);
    await handleSave();
    const cmd = activeFile.endsWith('.py') ? `python3 ${activeFile}` : `node ${activeFile}`;
    const res = await runtime.executeCommand(cmd);
    setOutput(res.stdout + res.stderr);
    setRunning(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 select-none">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Code className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-semibold text-slate-200">Code Studio IDE</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>
          <button
            onClick={handleRun}
            disabled={running}
            className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold transition disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run Script'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Project Explorer */}
        <div className="w-56 bg-slate-950/60 border-r border-slate-800 p-3 hidden sm:flex flex-col">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            <FolderTree className="w-3.5 h-3.5 text-blue-400" /> Project Files
          </div>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setActiveFile('/home/user/script.py')}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-left transition ${
                activeFile === '/home/user/script.py' ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" /> script.py
            </button>
            <button
              onClick={() => setActiveFile('/home/user/welcome.txt')}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs text-left transition ${
                activeFile === '/home/user/welcome.txt' ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" /> welcome.txt
            </button>
          </div>
        </div>

        {/* Editor & Console */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <textarea
            value={fileContent}
            onChange={e => setFileContent(e.target.value)}
            className="flex-1 w-full bg-slate-900 p-4 text-xs font-mono text-slate-200 focus:outline-none resize-none"
          />
          <div className="h-36 bg-slate-950 border-t border-slate-800 p-3 overflow-y-auto">
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Execution Console</div>
            <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap">{output || 'Click "Run Script" to execute.'}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
