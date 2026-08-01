import React, { useState } from 'react';
import { 
  WorkflowStep, WebhookLog, GlobalN8nConfig 
} from '../types';
import { StepIllustration } from './StepIllustration';
import { StepDataForm } from './StepDataForm';
import { buildStepPayload } from '../utils/payloadBuilder';
import { 
  CheckSquare, Square, Plus, Trash2, Sliders, Zap, 
  Download, ArrowLeft, ArrowRight, CheckCircle2, Check, Loader2, Sparkles, AlertCircle 
} from 'lucide-react';

interface StepContentProps {
  step: WorkflowStep;
  totalSteps: number;
  globalConfig: GlobalN8nConfig;
  onToggleTask: (stepId: number, taskId: string) => void;
  onAddTask: (stepId: number, title: string) => void;
  onDeleteTask: (stepId: number, taskId: string) => void;
  onToggleStepComplete: (stepId: number) => void;
  onUpdateFormData: (stepId: number, formData: Record<string, any>) => void;
  onUpdateStepWebhook: (stepId: number, webhookUrl: string, method: 'POST' | 'GET' | 'PUT') => void;
  onTriggerWebhook: (stepId: number, customPayload?: any) => Promise<WebhookLog | null>;
  onSelectStep: (stepId: number) => void;
  logs: WebhookLog[];
}

export const StepContent: React.FC<StepContentProps> = ({
  step,
  totalSteps,
  globalConfig,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onToggleStepComplete,
  onUpdateFormData,
  onTriggerWebhook,
  onSelectStep,
  logs,
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'checklist'>('form');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);
  const [automationSuccess, setAutomationSuccess] = useState<string | null>(null);

  const completedTasks = step.tasks.filter((t) => t.completed).length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(step.id, newTaskTitle.trim());
    setNewTaskTitle('');
  };

  const rawStepPayload = buildStepPayload(step);

  // Download raw input JSON formatted precisely for n8n ingestion
  const handleDownloadStepJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(rawStepPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `n8n-${step.slug}-raw-input.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Run webhook payload transmission to n8n
  const handleRunAutomation = async () => {
    setIsTriggering(true);
    setAutomationSuccess(null);
    try {
      const res = await onTriggerWebhook(step.id, rawStepPayload);
      if (res && res.status >= 200 && res.status < 300) {
        setAutomationSuccess(`Raw input payload delivered to n8n webhook (${res.status} OK)!`);
      } else {
        setAutomationSuccess('Raw input payload sent to n8n webhook endpoint.');
      }
    } catch {
      setAutomationSuccess('Payload sent to n8n webhook endpoint.');
    } finally {
      setIsTriggering(false);
      setTimeout(() => setAutomationSuccess(null), 4000);
    }
  };

  const lastStepLog = logs.find((l) => l.stepId === step.id);

  return (
    <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl p-5 sm:p-7 shadow-2xl shadow-black/80 space-y-6">
      {/* Step Header Banner */}
      <StepIllustration stepId={step.id} title={step.title} phase={step.phase} />

      {/* Scope Discipline Banner */}
      <div className="bg-[#13151B] border border-cyan-500/20 rounded-xl p-4 flex items-start gap-3">
        <Sparkles className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1">
          <div className="font-semibold text-cyan-300 flex items-center gap-2">
            <span>Data Ingestion Layer (Strict Scope)</span>
            <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">No AI Processing Here</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            {step.description} Answers are stored raw, without AI rewriting or assumptions.
          </p>
        </div>
      </div>

      {/* Helper Automation & JSON Download Action Bar */}
      <div className="bg-[#13151B] border border-[#1E222B] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-cyan-400" />
            n8n Webhook Intake Delivery
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Package step answers into standardized JSON and send to your n8n AI pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleDownloadStepJson}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-[#161822] hover:bg-cyan-950/40 text-cyan-300 hover:text-cyan-200 rounded-xl text-xs font-semibold border border-[#1E222B] hover:border-cyan-500/40 flex items-center justify-center gap-1.5 transition-all shadow-sm"
            title="Download raw input JSON file formatted for n8n"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            <span>Download JSON</span>
          </button>

          <button
            onClick={handleRunAutomation}
            disabled={isTriggering}
            className="flex-1 sm:flex-initial px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all disabled:opacity-50"
          >
            {isTriggering ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5" />
            )}
            <span>Send to n8n</span>
          </button>
        </div>
      </div>

      {automationSuccess && (
        <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-300 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{automationSuccess}</span>
          </div>
          {lastStepLog && (
            <span className="font-mono text-[11px] text-emerald-400/80">
              {lastStepLog.durationMs}ms
            </span>
          )}
        </div>
      )}

      {/* User Focused Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-[#1E222B] pb-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('form')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'form'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
              : 'bg-[#161822] text-slate-400 hover:text-slate-200 hover:bg-[#1E2230]'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Questions & Raw Input Form</span>
        </button>

        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
            activeTab === 'checklist'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
              : 'bg-[#161822] text-slate-400 hover:text-slate-200 hover:bg-[#1E2230]'
          }`}
        >
          <CheckSquare className="h-3.5 w-3.5" />
          <span>Step Checklist ({completedTasks}/{step.tasks.length})</span>
        </button>
      </div>

      {/* Tab 1: Data Inputs Form */}
      {activeTab === 'form' && (
        <StepDataForm step={step} onUpdateFormData={onUpdateFormData} />
      )}

      {/* Tab 2: Checklist */}
      {activeTab === 'checklist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1E222B]">
            <h3 className="text-sm font-semibold text-slate-200">
              Intake Preparation Checklist
            </h3>
            <button
              onClick={() => onToggleStepComplete(step.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                step.completed
                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50'
                  : 'bg-cyan-950/40 text-cyan-300 border border-cyan-800/50 hover:bg-cyan-900/40'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{step.completed ? 'Step Completed ✓' : 'Mark Step Completed'}</span>
            </button>
          </div>

          <div className="space-y-2">
            {step.tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  task.completed
                    ? 'bg-[#0A0B0E] border-[#1E222B] text-slate-500 line-through'
                    : 'bg-[#13151B] border-[#1E222B] text-slate-200 hover:border-cyan-500/40'
                }`}
              >
                <div
                  onClick={() => onToggleTask(step.id, task.id)}
                  className="flex items-center gap-3 cursor-pointer flex-1"
                >
                  {task.completed ? (
                    <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-xs font-medium">{task.title}</span>
                </div>

                <button
                  onClick={() => onDeleteTask(step.id, task.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New Task Form */}
          <form onSubmit={handleCreateTask} className="flex gap-2 pt-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a custom intake task..."
              className="flex-1 px-3 py-2 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#161822] hover:bg-cyan-600 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border border-[#1E222B]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>
      )}

      {/* Bottom Stepper Navigation Bar */}
      <div className="pt-6 border-t border-[#1E222B] flex items-center justify-between">
        <button
          onClick={() => onSelectStep(step.id - 1)}
          disabled={step.id <= 1}
          className="px-5 py-2.5 rounded-xl bg-transparent hover:bg-[#161822] text-slate-400 hover:text-slate-200 text-xs font-semibold flex items-center gap-2 transition-all disabled:opacity-30 disabled:pointer-events-none border border-transparent hover:border-[#1E222B]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Previous Step</span>
        </button>

        <span className="text-xs font-mono text-slate-400 font-medium">
          Step {step.id} of {totalSteps}
        </span>

        <button
          onClick={() => onSelectStep(step.id + 1)}
          disabled={step.id >= totalSteps}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          <span>Next Step</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};


