import React, { useState } from 'react';
import { X, FileJson, Copy, Check, Download, Upload, AlertCircle, Save, Workflow } from 'lucide-react';
import { WorkflowProjectState } from '../types';
import { buildCombinedDiscoveryPayload, generateN8nWorkflowJsonTemplate } from '../utils/payloadBuilder';

interface JsonConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: WorkflowProjectState;
  onUpdateFullState: (newState: WorkflowProjectState) => void;
}

export const JsonConfigModal: React.FC<JsonConfigModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateFullState,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'discoveryPayload' | 'n8nWorkflowTemplate' | 'fullAppState'>('discoveryPayload');
  const [jsonString, setJsonString] = useState(() => JSON.stringify(buildCombinedDiscoveryPayload(state), null, 2));
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSwitchTab = (tab: 'discoveryPayload' | 'n8nWorkflowTemplate' | 'fullAppState') => {
    setActiveTab(tab);
    setError(null);
    if (tab === 'discoveryPayload') {
      setJsonString(JSON.stringify(buildCombinedDiscoveryPayload(state), null, 2));
    } else if (tab === 'n8nWorkflowTemplate') {
      setJsonString(JSON.stringify(generateN8nWorkflowJsonTemplate(), null, 2));
    } else {
      setJsonString(JSON.stringify(state, null, 2));
    }
  };

  const handleApply = () => {
    try {
      const parsed = JSON.parse(jsonString);
      if (activeTab === 'fullAppState') {
        if (!parsed || !Array.isArray(parsed.steps)) {
          throw new Error("Invalid format: Root JSON must include a 'steps' array.");
        }
        onUpdateFullState(parsed as WorkflowProjectState);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
      } else {
        setError("Note: You are viewing a payload export tab. Switch to 'Full App State' tab to apply JSON modifications to the application.");
      }
    } catch (err: any) {
      setError(err?.message || "Invalid JSON formatting");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = activeTab === 'discoveryPayload' 
      ? 'project_discovery_payload.json' 
      : activeTab === 'n8nWorkflowTemplate' 
      ? 'n8n_discovery_workflow_template.json' 
      : 'project_discovery_app_state.json';

    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        setJsonString(JSON.stringify(parsed, null, 2));
        setError(null);
      } catch (err: any) {
        setError("Failed to parse uploaded JSON file: " + err?.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1E222B] flex items-center justify-between bg-[#13151B]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                n8n Payload & JSON Export Manager
              </h2>
              <p className="text-xs text-slate-400">
                Package raw intake JSON for n8n or download the pre-built n8n AI workflow template
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-3 bg-[#0A0B0E] border-b border-[#1E222B] flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => handleSwitchTab('discoveryPayload')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all border-t border-x ${
              activeTab === 'discoveryPayload'
                ? 'bg-[#0F1115] border-[#1E222B] text-cyan-400'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>Combined Discovery Payload (n8n JSON)</span>
          </button>

          <button
            onClick={() => handleSwitchTab('n8nWorkflowTemplate')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all border-t border-x ${
              activeTab === 'n8nWorkflowTemplate'
                ? 'bg-[#0F1115] border-[#1E222B] text-cyan-400'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Workflow className="h-3.5 w-3.5" />
            <span>n8n Workflow Export (.json)</span>
          </button>

          <button
            onClick={() => handleSwitchTab('fullAppState')}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold flex items-center gap-2 transition-all border-t border-x ${
              activeTab === 'fullAppState'
                ? 'bg-[#0F1115] border-[#1E222B] text-cyan-400'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Full App State Config</span>
          </button>
        </div>

        {/* Modal Body: Editor */}
        <div className="p-6 flex-1 overflow-y-auto space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs">
              <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {savedSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 text-xs">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>Workflow state updated successfully from JSON!</span>
            </div>
          )}

          <div className="relative">
            <textarea
              value={jsonString}
              onChange={(e) => {
                setJsonString(e.target.value);
                setError(null);
              }}
              rows={16}
              className="w-full p-4 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500 leading-relaxed font-normal"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#1E222B] bg-[#13151B] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#161822] hover:bg-[#1E2230] text-slate-300 hover:text-white text-xs font-medium border border-[#1E222B] flex items-center gap-1.5 transition-colors">
              <Upload className="h-3.5 w-3.5 text-cyan-400" />
              <span>Upload .json</span>
              <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              onClick={handleDownload}
              className="px-3 py-1.5 rounded-lg bg-[#161822] hover:bg-[#1E2230] text-slate-300 hover:text-white text-xs font-medium border border-[#1E222B] flex items-center gap-1.5 transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-blue-400" />
              <span>Download JSON</span>
            </button>

            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-[#161822] hover:bg-[#1E2230] text-slate-300 hover:text-white text-xs font-medium border border-[#1E222B] flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Payload'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Close
            </button>
            {activeTab === 'fullAppState' && (
              <button
                onClick={handleApply}
                className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Apply State Changes</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

