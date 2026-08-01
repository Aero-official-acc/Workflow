import React from 'react';
import { WorkflowStep } from '../types';
import { Sliders, CheckCircle, Info } from 'lucide-react';

interface StepDataFormProps {
  step: WorkflowStep;
  onUpdateFormData: (stepId: number, formData: Record<string, any>) => void;
}

export const StepDataForm: React.FC<StepDataFormProps> = ({ step, onUpdateFormData }) => {
  const handleChange = (key: string, value: any) => {
    const updated = { ...step.formData, [key]: value };
    onUpdateFormData(step.id, updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-[#1E222B]">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Step Data & Custom Inputs
          </h3>
        </div>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Info className="h-3.5 w-3.5 text-cyan-400" />
          Auto-saved to step payload
        </span>
      </div>

      {step.fields && step.fields.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {step.fields.map((field) => {
            const currentValue = step.formData?.[field.key] ?? field.defaultValue ?? '';

            if (field.type === 'textarea') {
              return (
                <div key={field.key} className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    {field.label}
                  </label>
                  <textarea
                    rows={3}
                    value={currentValue}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors font-sans"
                  />
                </div>
              );
            }

            if (field.type === 'select') {
              return (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    {field.label}
                  </label>
                  <select
                    value={currentValue}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="w-full px-3 py-2 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0A0B0E] text-slate-100">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            return (
              <div key={field.key} className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={currentValue}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 bg-[#0A0B0E] border border-[#1E222B] rounded-xl text-xs text-slate-400">
          No custom fields required for this step. Default payload values will be used.
        </div>
      )}
    </div>
  );
};
