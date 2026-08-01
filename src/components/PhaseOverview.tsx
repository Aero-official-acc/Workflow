import React from 'react';
import { X, CheckCircle2, Circle, ArrowRight, Layers } from 'lucide-react';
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

  const phases = [
    { num: 1, name: 'Phase 1: Discovery & Planning', steps: steps.filter((s) => s.phaseNumber === 1) },
    { num: 2, name: 'Phase 2: Architecture & Design', steps: steps.filter((s) => s.phaseNumber === 2) },
    { num: 3, name: 'Phase 3: Core Engineering', steps: steps.filter((s) => s.phaseNumber === 3) },
    { num: 4, name: 'Phase 4: Quality & Delivery', steps: steps.filter((s) => s.phaseNumber === 4) },
    { num: 5, name: 'Phase 5: Operations & Maintenance', steps: steps.filter((s) => s.phaseNumber === 5) },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1E222B] flex items-center justify-between bg-[#13151B]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Full 22-Step SDLC Pipeline Matrix
              </h2>
              <p className="text-xs text-slate-400">
                Visual roadmap across all 5 development phases with n8n integration points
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

        {/* Matrix Grid Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {phases.map((p) => {
            const completedCount = p.steps.filter((s) => s.completed).length;

            return (
              <div key={p.num} className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-[#1E222B]">
                  <h3 className="text-xs font-bold text-cyan-400 font-mono uppercase tracking-wider">
                    {p.name}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400">
                    {completedCount} of {p.steps.length} completed
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {p.steps.map((step) => (
                    <div
                      key={step.id}
                      onClick={() => {
                        onSelectStep(step.id);
                        onClose();
                      }}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between space-y-2 group ${
                        step.completed
                          ? 'bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-500/60'
                          : 'bg-[#13151B] border-[#1E222B] hover:border-cyan-500/60 hover:bg-[#181C26]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-bold font-mono text-cyan-400">
                          #{step.id}
                        </span>
                        {step.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-600 shrink-0" />
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {step.title}
                      </h4>

                      <p className="text-[11px] text-slate-400 line-clamp-2">
                        {step.summary}
                      </p>

                      <div className="flex items-center justify-between pt-1 border-t border-[#1E222B] text-[10px] font-mono text-slate-500">
                        <span>n8n:{step.slug}</span>
                        <ArrowRight className="h-3 w-3 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
