import React from 'react';
import { X, CheckCircle2, Circle, ArrowRight, Sparkles, Database, Cpu, ShieldAlert } from 'lucide-react';
import { WorkflowStep } from '../types';

interface PhaseOverviewProps {
  isOpen: boolean;
  onClose: () => void;
  steps: WorkflowStep[];
  onSelectStep: (stepId: number) => void;
}

export const PhaseOverview: React.FC<PhaseOverviewProps> = ({
  isOpen,
  onClose,
  steps,
  onSelectStep,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E222B] flex items-center justify-between bg-[#13151B]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Project Discovery Workflow & Architecture Overview
              </h2>
              <p className="text-xs text-slate-400">
                Data Collection Layer → Structured JSON Package → n8n AI Reasoning Engine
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

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Role Separation Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#13151B] border border-cyan-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
                <Database className="h-4 w-4" />
                <span>This System (Data Ingestion Layer)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                <li>Collects raw user answers exactly as provided</li>
                <li>Ensures format consistency & normalized structure</li>
                <li>Packages data into valid JSON payloads</li>
                <li>Delivers payloads to n8n Webhook endpoints</li>
                <li className="text-cyan-300 font-semibold">Strict Rule: No AI reasoning, assumptions, or input rewriting</li>
              </ul>
            </div>

            <div className="bg-[#13151B] border border-blue-500/30 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                <Cpu className="h-4 w-4" />
                <span>n8n Pipeline (AI Reasoning Layer)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                <li>Receives structured raw intake payload from webhook</li>
                <li>Asks follow-up questions & refines user stories</li>
                <li>Detects missing requirements & hidden constraints</li>
                <li>Generates comprehensive technical design specs</li>
                <li className="text-blue-300 font-semibold">Performs all AI analysis & reasoning downstream</li>
              </ul>
            </div>
          </div>

          {/* Steps Overview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-1 border-b border-[#1E222B]">
              <h3 className="text-xs font-bold text-cyan-400 font-mono uppercase tracking-wider">
                Discovery Intake Steps (Scope: First 3 Steps Only)
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {steps.filter((s) => s.completed).length} of {steps.length} steps completed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {steps.map((step) => (
                <div
                  key={step.id}
                  onClick={() => {
                    onSelectStep(step.id);
                    onClose();
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-3 group ${
                    step.completed
                      ? 'bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-500/60'
                      : 'bg-[#13151B] border-[#1E222B] hover:border-cyan-500/60 hover:bg-[#181C26]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold font-mono text-cyan-400">
                      Step {step.id}
                    </span>
                    {step.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-600 shrink-0" />
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {step.title}
                  </h4>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {step.summary}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#1E222B] text-[10px] font-mono text-slate-500">
                    <span>Slug: {step.slug}</span>
                    <ArrowRight className="h-3 w-3 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

