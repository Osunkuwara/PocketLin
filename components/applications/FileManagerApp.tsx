'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Folder, FileText, Plus, Trash2, RefreshCw } from 'lucide-react';
import { IRuntimeAdapter } from '@/runtimes/RuntimeAdapter';
import { VirtualFile } from '@/types/linux';

interface FileManagerAppProps {
  runtime: IRuntimeAdapter;
}

export const FileManagerApp: React.FC<FileManagerAppProps> = ({ runtime }) => {
  const [currentPath, setCurrentPath] = useState<string>('/home/user');
  const [files, setFiles] = useState<VirtualFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<VirtualFile | null>(null);
  const [editingContent, setEditingContent] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState<string>('');
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [newIsFolder, setNewIsFolder] = useState<boolean>(false);

  const loadFiles = useCallback(async () => {
    try {
      const list = await runtime.listFiles(currentPath);
      setFiles(list);
    } catch (e) {
      console.error(e);
    }
  }, [currentPath, runtime]);

  useEffect(() => {
    let active = true;
    runtime.listFiles(currentPath).then(list => {
      if (active) setFiles(list);
    }).catch(console.error);
    return () => { active = false; };
  }, [currentPath, runtime]);

  const handleOpen = async (file: VirtualFile) => {
    if (file.isDirectory) {
      setCurrentPath(file.path);
    } else {
      try {
        const content = await runtime.readFile(file.path);
        setSelectedFile(file);
        setEditingContent(content);
        setIsEditing(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleSaveFile = async () => {
    if (!selectedFile) return;
    await runtime.writeFile(selectedFile.path, editingContent);
    setIsEditing(false);
    loadFiles();
  };

  const handleDelete = async (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete ${path}?`)) {
      await runtime.deleteFile(path);
      loadFiles();
    }
  };

  const handleCreateNew = async () => {
    if (!newFileName) return;
    const path = `${currentPath === '/' ? '' : currentPath}/${newFileName}`;
    if (newIsFolder) {
      await runtime.executeCommand(`mkdir -p ${path}`);
    } else {
      await runtime.writeFile(path, '# New file\n');
    }
    setShowNewModal(false);
    setNewFileName('');
    loadFiles();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 select-none">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <span>Path:</span>
          <span className="px-2 py-1 bg-slate-900 rounded border border-slate-800 text-blue-400 font-semibold">{currentPath}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setNewIsFolder(false);
              setShowNewModal(true);
            }}
            className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs transition"
          >
            <Plus className="w-3.5 h-3.5" /> New File
          </button>
          <button
            onClick={loadFiles}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Grid / Editor */}
      <div className="flex-1 flex overflow-hidden">
        {isEditing && selectedFile ? (
          <div className="flex-1 flex flex-col p-4 bg-slate-950">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-blue-400 font-semibold">Editing: {selectedFile.path}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveFile}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </div>
            <textarea
              value={editingContent}
              onChange={e => setEditingContent(e.target.value)}
              className="flex-1 w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
        ) : (
          <div className="flex-1 p-4 overflow-y-auto">
            {files.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-500 text-xs">Directory is empty</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {files.map(file => (
                  <div
                    key={file.path}
                    onClick={() => handleOpen(file)}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {file.isDirectory ? (
                        <Folder className="w-5 h-5 text-amber-400 shrink-0" />
                      ) : (
                        <FileText className="w-5 h-5 text-blue-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-200 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{file.size} bytes · {file.permissions}</p>
                      </div>
                    </div>
                    <button
                      onClick={e => handleDelete(file.path, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 rounded transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New File Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 text-slate-100 shadow-2xl">
            <h3 className="text-base font-semibold mb-3">Create New Item</h3>
            <input
              type="text"
              placeholder="Filename (e.g., script.py)"
              value={newFileName}
              onChange={e => setNewFileName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 mb-4 focus:outline-none focus:border-blue-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowNewModal(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNew}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
