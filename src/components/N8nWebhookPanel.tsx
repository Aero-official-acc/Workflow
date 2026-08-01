import React, { useState } from 'react';
import { Webhook, Send, Loader2, CheckCircle2, AlertCircle, Copy, Check, Clock, ChevronDown, ChevronUp, Code2 } from 'lucide-react';
import { WorkflowStep, WebhookLog, GlobalN8nConfig } from '../types';

interface N8nWebhookPanelProps {
  step: WorkflowStep;
  globalConfig: GlobalN8nConfig;
  onTriggerWebhook: (stepId: number, customPayload?: any) => Promise<WebhookLog | null>;
  onUpdateStepWebhook: (stepId: number, webhookUrl: string, method: 'POST' | 'GET' | 'PUT') => void;
  logs: WebhookLog[];
}

export const N8nWebhookPanel: React.FC<N8nWebhookPanelProps> = ({
  step,
  globalConfig,
  onTriggerWebhook,
  onUpdateStepWebhook,
  logs,
}) => {
  const [loading, setLoading] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [lastLog, setLastLog] = useState<WebhookLog | null>(
    logs.find((l) => l.stepId === step.id) || null
  );

  const [webhookUrlInput, setWebhookUrlInput] = useState(step.webhookUrl);
  const [method, setMethod] = useState<'POST' | 'GET' | 'PUT'>(step.webhookMethod || 'POST');

  const compiledPayload = {
    event: "workflow_step_triggered",
    timestamp: new Date().toISOString(),
    step: {
      id: step.id,
      slug: step.slug,
      title: step.title,
      phase: step.phase,
      phaseNumber: step.phaseNumber,
      completed: step.completed,
    },
    tasks: step.tasks,
    formData: step.formData,
  };

  const handleUrlBlur = () => {
    onUpdateStepWebhook(step.id, webhookUrlInput, method);
  };

  const handleMethodChange = (newMethod: 'POST' | 'GET' | 'PUT') => {
    setMethod(newMethod);
    onUpdateStepWebhook(step.id, webhookUrlInput, newMethod);
  };

  const handleTrigger = async () => {
    setLoading(true);
    try {
      const result = await onTriggerWebhook(step.id, compiledPayload);
      if (result) {
        setLastLog(result);
      }
    } catch (err) {
      console.error("Webhook trigger error:", err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'response' | 'payload') => {
    navigator.clipboard.writeText(text);
    if (type === 'response') {
      setCopiedResponse(true);
      setTimeout(() => setCopiedResponse(false), 2000);
    } else {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    }
  };

  const stepLogs = logs.filter((l) => l.stepId === step.id);

  return (
    <div className="space-y-4">
      {/* Webhook Configuration Header */}
      <div className="bg-[#0A0B0E] border border-[#1E222B] rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-cyan-400" />
            <span className="text-xs font-semibold text-slate-200">
              n8n Webhook Endpoint Configuration
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
            {step.slug}
          </span>
        </div>

        {/* URL and Method Row */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <select
            value={method}
            onChange={(e) => handleMethodChange(e.target.value as any)}
            className="w-full sm:w-28 px-3 py-2 bg-[#13151B] border border-[#1E222B] rounded-lg text-xs font-bold text-cyan-400 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="POST">POST</option>
            <option value="GET">GET</option>
            <option value="PUT">PUT</option>
          </select>

          <input
            type="text"
            value={webhookUrlInput}
            onChange={(e) => setWebhookUrlInput(e.target.value)}
            onBlur={handleUrlBlur}
            placeholder="https://n8n.your-domain.com/webhook/step-slug"
            className="flex-1 w-full px-3 py-2 bg-[#13151B] border border-[#1E222B] rounded-lg text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />

          <button
            onClick={handleTrigger}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50 min-w-[140px]"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Calling n8n...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Trigger Webhook</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Response Status Banner */}
      {lastLog && (
        <div
          className={`border rounded-xl p-4 transition-all ${
            lastLog.ok
              ? 'bg-emerald-950/20 border-emerald-800/40'
              : 'bg-rose-950/20 border-rose-800/40'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {lastLog.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-400" />
              )}
              <span className={`text-xs font-bold ${lastLog.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                {lastLog.ok ? `HTTP ${lastLog.status} OK` : `HTTP ${lastLog.status} Execution Error`}
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-cyan-400" />
                {lastLog.durationMs}ms
              </span>
              <span>{new Date(lastLog.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Response Data Inspector */}
          <div className="relative mt-2">
            <div className="flex items-center justify-between bg-[#13151B] px-3 py-1.5 rounded-t-lg border-x border-t border-[#1E222B] text-[11px] text-slate-400 font-mono">
              <span>Response Body</span>
              <button
                onClick={() => copyToClipboard(JSON.stringify(lastLog.responseData, null, 2), 'response')}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                {copiedResponse ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copiedResponse ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 bg-[#0A0B0E] border border-[#1E222B] rounded-b-lg text-xs font-mono text-emerald-400 overflow-x-auto max-h-48 leading-relaxed">
              {typeof lastLog.responseData === 'object'
                ? JSON.stringify(lastLog.responseData, null, 2)
                : String(lastLog.responseData || 'No content returned')}
            </pre>
          </div>
        </div>
      )}

      {/* Toggle Step Execution Logs */}
      {stepLogs.length > 0 && (
        <div className="bg-[#0A0B0E] border border-[#1E222B] rounded-xl p-3">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200"
          >
            <span className="font-medium">
              Past Execution Logs ({stepLogs.length} calls)
            </span>
            {showLogs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showLogs && (
            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
              {stepLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between p-2 rounded bg-[#13151B] text-[11px] font-mono border border-[#1E222B]"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        log.ok ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      {log.status}
                    </span>
                    <span className="text-slate-300 truncate max-w-[200px]">{log.url}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <span>{log.durationMs}ms</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
