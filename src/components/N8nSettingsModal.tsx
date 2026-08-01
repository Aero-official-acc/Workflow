import React, { useState } from 'react';
import { X, Webhook, Save, Plus, Trash2, Check } from 'lucide-react';
import { GlobalN8nConfig } from '../types';

interface N8nSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GlobalN8nConfig;
  onSaveConfig: (newConfig: GlobalN8nConfig) => void;
}

export const N8nSettingsModal: React.FC<N8nSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}) => {
  if (!isOpen) return null;

  const [baseUrl, setBaseUrl] = useState(config.baseUrl || '');
  const [autoTrigger, setAutoTrigger] = useState(config.autoTriggerOnComplete || false);
  const [headers, setHeaders] = useState<Array<{ key: string; value: string }>>(
    Object.entries(config.defaultHeaders || {}).map(([key, value]) => ({ key, value }))
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '' }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...headers];
    updated[index][field] = val;
    setHeaders(updated);
  };

  const handleSave = () => {
    const defaultHeaders: Record<string, string> = {};
    headers.forEach((h) => {
      if (h.key.trim()) {
        defaultHeaders[h.key.trim()] = h.value;
      }
    });

    onSaveConfig({
      baseUrl,
      defaultHeaders,
      autoTriggerOnComplete: autoTrigger,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden space-y-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E222B] flex items-center justify-between bg-[#13151B]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Webhook className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Global n8n Integration Settings
              </h2>
              <p className="text-xs text-slate-400">
                Configure base Webhook URL, authentication headers, and execution triggers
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

        {/* Form Body */}
        <div className="p-6 space-y-5">
          {savedSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 text-xs">
              <Check className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>n8n Global Settings saved!</span>
            </div>
          )}

          {/* Base URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Default n8n Webhook Base URL
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://primary-production.up.railway.app/webhook/"
              className="w-full px-3 py-2 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
            />
            <p className="text-[11px] text-slate-500">
              Step slugs will automatically append to this base URL if modified.
            </p>
          </div>

          {/* Headers */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Default HTTP Headers
              </label>
              <button
                type="button"
                onClick={handleAddHeader}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
              >
                <Plus className="h-3 w-3" />
                <span>Add Header</span>
              </button>
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {headers.map((h, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={h.key}
                    onChange={(e) => handleHeaderChange(i, 'key', e.target.value)}
                    placeholder="Header Key (e.g. Authorization)"
                    className="flex-1 px-3 py-1.5 bg-[#0A0B0E] border border-[#1E222B] rounded-lg text-xs font-mono text-slate-200"
                  />
                  <input
                    type="text"
                    value={h.value}
                    onChange={(e) => handleHeaderChange(i, 'value', e.target.value)}
                    placeholder="Header Value"
                    className="flex-1 px-3 py-1.5 bg-[#0A0B0E] border border-[#1E222B] rounded-lg text-xs font-mono text-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHeader(i)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Auto Trigger Toggle */}
          <div className="pt-2 border-t border-[#1E222B] flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-200 block">
                Auto-trigger n8n Webhook on Step Completion
              </span>
              <span className="text-[11px] text-slate-400 block">
                Automatically fire the n8n webhook call when you mark a step as completed.
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoTrigger}
              onChange={(e) => setAutoTrigger(e.target.checked)}
              className="h-4 w-4 rounded accent-cyan-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1E222B] bg-[#13151B] flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};
