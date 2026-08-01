import React from 'react';
import { FileJson, Webhook, RotateCcw, Search, Code, Sparkles } from 'lucide-react';
import { WorkflowProjectState } from '../types';

interface HeaderProps {
  state: WorkflowProjectState;
  onOpenJsonModal: () => void;
  onOpenN8nSettings: () => void;
  onOpenPhaseOverview: () => void;
  onResetState: () => void;
  onSelectStep: (stepId: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  state,
  onOpenJsonModal,
  onOpenN8nSettings,
  onOpenPhaseOverview,
  onResetState,
  onSelectStep,
}) => {
  const completedCount = state.steps.filter((s) => s.completed).length;
  const progressPercent = Math.round((completedCount / state.steps.length) * 100);

  return (
    <header className="sticky top-0 z-40 bg-[#0A0B0E]/90 backdrop-blur-md border-b border-[#1E222B] px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Branding & Project Name */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-cyan-400 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="h-full w-full bg-[#0A0B0E] rounded-[10px] flex items-center justify-center">
              <Webhook className="h-5 w-5 text-cyan-400 animate-pulse" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">
                {state.projectName || 'Project Discovery Data Collector'}
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono font-bold">
                n8n Input Layer
              </span>
            </div>
            <p className="text-xs text-slate-400 line-clamp-1 max-w-md">
              Raw Data Ingestion → Package JSON → n8n AI Reasoning Pipeline
            </p>
          </div>
        </div>

        {/* Center: Search / Step Select & Progress */}
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={state.currentStepId}
              onChange={(e) => onSelectStep(Number(e.target.value))}
              className="w-full pl-9 pr-8 py-1.5 bg-[#13151B] border border-[#1E222B] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer font-medium"
            >
              {state.steps.map((step) => (
                <option key={step.id} value={step.id} className="bg-[#13151B] text-slate-200">
                  {step.title} {step.completed ? '✓' : ''}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
              ▼
            </div>
          </div>

          {/* Progress badge */}
          <div className="hidden sm:flex items-center gap-2 bg-[#13151B] px-3 py-1.5 rounded-lg border border-[#1E222B] min-w-[130px]">
            <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-cyan-500 to-blue-600 h-full rounded-full transition-all duration-500 shadow-sm shadow-cyan-500/40"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-cyan-400 font-mono whitespace-nowrap">
              {completedCount}/{state.steps.length} ({progressPercent}%)
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenPhaseOverview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13151B] hover:bg-[#1C202A] text-slate-300 hover:text-white border border-[#1E222B] hover:border-cyan-500/30 text-xs font-medium transition-colors"
            title="n8n AI Role & Scope Overview"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Discovery Workflow</span>
          </button>

          <button
            onClick={onOpenJsonModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13151B] hover:bg-[#1C202A] text-slate-300 hover:text-white border border-[#1E222B] hover:border-cyan-500/30 text-xs font-medium transition-colors"
            title="Export or Import n8n Intake JSON & Workflow Template"
          >
            <FileJson className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">n8n JSON Payload</span>
          </button>

          <button
            onClick={onOpenN8nSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13151B] hover:bg-[#1C202A] text-slate-300 hover:text-white border border-[#1E222B] hover:border-cyan-500/30 text-xs font-medium transition-colors"
            title="Configure n8n Webhook Endpoint Base URL"
          >
            <Code className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">n8n Config</span>
          </button>

          <button
            onClick={onResetState}
            className="p-1.5 rounded-lg bg-[#13151B] hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-[#1E222B] hover:border-rose-500/30 text-xs transition-colors"
            title="Reset Project Discovery Intake Form"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};

