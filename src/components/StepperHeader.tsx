import React, { useRef, useEffect } from 'react';
import { Check, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { WorkflowStep } from '../types';

interface StepperHeaderProps {
  steps: WorkflowStep[];
  currentStepId: number;
  onSelectStep: (stepId: number) => void;
}

export const StepperHeader: React.FC<StepperHeaderProps> = ({
  steps,
  currentStepId,
  onSelectStep,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeNodeRef = useRef<HTMLButtonElement>(null);

  const [selectedPhaseFilter, setSelectedPhaseFilter] = React.useState<number | 'all'>('all');

  const phases = [
    { num: 1, name: '1. Discovery & Planning' },
    { num: 2, name: '2. Architecture & Design' },
    { num: 3, name: '3. Core Engineering' },
    { num: 4, name: '4. Quality & Delivery' },
    { num: 5, name: '5. Operations & Maint' },
  ];

  const filteredSteps = selectedPhaseFilter === 'all'
    ? steps
    : steps.filter((s) => s.phaseNumber === selectedPhaseFilter);

  // Auto-scroll active node into view when step changes
  useEffect(() => {
    if (activeNodeRef.current && scrollContainerRef.current) {
      activeNodeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [currentStepId, selectedPhaseFilter]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#0F1115] border border-[#1E222B] rounded-2xl p-4 sm:p-5 shadow-2xl shadow-black/80 my-4">
      {/* Phase Filter Tabs */}
      <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#1E222B] overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 min-w-max">
          <button
            onClick={() => setSelectedPhaseFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedPhaseFilter === 'all'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-[#161822] text-slate-400 hover:text-slate-200 hover:bg-[#1E2230]'
            }`}
          >
            All 22 Steps
          </button>

          {phases.map((p) => (
            <button
              key={p.num}
              onClick={() => setSelectedPhaseFilter(p.num)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                selectedPhaseFilter === p.num
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                  : 'bg-[#161822] text-slate-400 hover:text-slate-200 hover:bg-[#1E2230]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Scroll Arrows */}
        <div className="hidden md:flex items-center gap-1 pl-2">
          <button
            onClick={() => handleScroll('left')}
            className="p-1 rounded-md bg-[#161822] hover:bg-[#1E2230] text-slate-300 transition-colors"
            title="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleScroll('right')}
            className="p-1 rounded-md bg-[#161822] hover:bg-[#1E2230] text-slate-300 transition-colors"
            title="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stepper Node Line Container (Recreating user image screenshot) */}
      <div
        ref={scrollContainerRef}
        className="flex items-center overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth px-2"
      >
        {filteredSteps.map((step, idx) => {
          const isCurrent = step.id === currentStepId;
          const isCompleted = step.completed;
          const isPast = step.id < currentStepId;
          const isLast = idx === filteredSteps.length - 1;

          return (
            <React.Fragment key={step.id}>
              {/* Step Circle Node */}
              <div className="flex flex-col items-center group relative min-w-[70px]">
                <button
                  ref={isCurrent ? activeNodeRef : null}
                  onClick={() => onSelectStep(step.id)}
                  className={`relative flex items-center justify-center transition-all duration-300 ${
                    isCompleted
                      ? 'w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/40 hover:scale-110'
                      : isCurrent
                      ? 'w-11 h-11 rounded-full bg-cyan-500 border-2 border-cyan-300 text-white shadow-xl shadow-cyan-500/50 ring-4 ring-cyan-500/20 hover:scale-105'
                      : 'w-10 h-10 rounded-full bg-[#161822] border border-[#242936] text-slate-400 hover:border-cyan-500/50 hover:text-slate-200 hover:scale-105'
                  }`}
                  title={`Step ${step.id}: ${step.title}`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : isCurrent ? (
                    /* Active step white center dot as seen in screenshot */
                    <div className="w-3.5 h-3.5 rounded-full bg-white shadow-sm shadow-white animate-pulse" />
                  ) : (
                    <span className="text-xs font-semibold">{step.id}</span>
                  )}
                </button>

                {/* Step Title Label below node */}
                <span
                  onClick={() => onSelectStep(step.id)}
                  className={`mt-2 text-[11px] font-medium text-center line-clamp-1 max-w-[85px] cursor-pointer transition-colors ${
                    isCurrent
                      ? 'text-cyan-400 font-bold'
                      : isCompleted
                      ? 'text-emerald-400 font-semibold'
                      : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                >
                  {step.title}
                </span>

                {/* Status Indicator Tag */}
                {step.lastWebhookStatus && (
                  <span
                    className={`mt-0.5 text-[9px] px-1.5 py-0.2 rounded font-mono ${
                      step.lastWebhookStatus.ok
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                        : 'bg-rose-950/60 text-rose-400 border border-rose-800/40'
                    }`}
                  >
                    n8n:{step.lastWebhookStatus.status}
                  </span>
                )}
              </div>

              {/* Connecting Line between steps */}
              {!isLast && (
                <div
                  className={`flex-1 min-w-[32px] sm:min-w-[48px] h-[3px] my-auto mx-1 rounded-full transition-all ${
                    isCompleted || isPast
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 shadow-sm shadow-cyan-500/30'
                      : 'bg-slate-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
