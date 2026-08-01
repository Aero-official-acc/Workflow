/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WorkflowProjectState, WebhookLog, GlobalN8nConfig } from './types';
import { getInitialWorkflowState, saveWorkflowState, resetWorkflowState } from './data/initialData';
import { Header } from './components/Header';
import { StepperHeader } from './components/StepperHeader';
import { StepContent } from './components/StepContent';
import { JsonConfigModal } from './components/JsonConfigModal';
import { N8nSettingsModal } from './components/N8nSettingsModal';
import { PhaseOverview } from './components/PhaseOverview';

export default function App() {
  const [state, setState] = useState<WorkflowProjectState>(getInitialWorkflowState);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [isN8nSettingsOpen, setIsN8nSettingsOpen] = useState(false);
  const [isPhaseOverviewOpen, setIsPhaseOverviewOpen] = useState(false);

  // Sync state to localStorage whenever state changes
  useEffect(() => {
    saveWorkflowState(state);
  }, [state]);

  // Keyboard navigation shortcuts (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      if (isJsonModalOpen || isN8nSettingsOpen || isPhaseOverviewOpen) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (state.currentStepId > 1) {
          handleSelectStep(state.currentStepId - 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (state.currentStepId < state.steps.length) {
          handleSelectStep(state.currentStepId + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.currentStepId, state.steps.length, isJsonModalOpen, isN8nSettingsOpen, isPhaseOverviewOpen]);

  const handleSelectStep = (stepId: number) => {
    if (stepId >= 1 && stepId <= state.steps.length) {
      setState((prev) => ({ ...prev, currentStepId: stepId }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleTask = (stepId: number, taskId: string) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) => {
        if (step.id === stepId) {
          return {
            ...step,
            tasks: step.tasks.map((task) =>
              task.id === taskId ? { ...task, completed: !task.completed } : task
            ),
          };
        }
        return step;
      }),
    }));
  };

  const handleAddTask = (stepId: number, title: string) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) => {
        if (step.id === stepId) {
          const newTask = {
            id: `task-${Date.now()}`,
            title,
            completed: false,
          };
          return { ...step, tasks: [...step.tasks, newTask] };
        }
        return step;
      }),
    }));
  };

  const handleDeleteTask = (stepId: number, taskId: string) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) => {
        if (step.id === stepId) {
          return { ...step, tasks: step.tasks.filter((t) => t.id !== taskId) };
        }
        return step;
      }),
    }));
  };

  const handleToggleStepComplete = (stepId: number) => {
    let newlyCompleted = false;

    setState((prev) => {
      const updatedSteps = prev.steps.map((step) => {
        if (step.id === stepId) {
          newlyCompleted = !step.completed;
          return { ...step, completed: !step.completed };
        }
        return step;
      });
      return { ...prev, steps: updatedSteps };
    });

    // Auto trigger webhook if enabled
    if (newlyCompleted && state.globalN8nConfig.autoTriggerOnComplete) {
      handleTriggerWebhook(stepId);
    }
  };

  const handleUpdateFormData = (stepId: number, formData: Record<string, any>) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) =>
        step.id === stepId ? { ...step, formData } : step
      ),
    }));
  };

  const handleUpdateStepWebhook = (
    stepId: number,
    webhookUrl: string,
    webhookMethod: 'POST' | 'GET' | 'PUT'
  ) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) =>
        step.id === stepId ? { ...step, webhookUrl, webhookMethod } : step
      ),
    }));
  };

  const handleTriggerWebhook = async (
    stepId: number,
    customPayload?: any
  ): Promise<WebhookLog | null> => {
    const targetStep = state.steps.find((s) => s.id === stepId);
    if (!targetStep) return null;

    const payloadToDeliver = customPayload || {
      event: 'workflow_step_triggered',
      timestamp: new Date().toISOString(),
      step: {
        id: targetStep.id,
        slug: targetStep.slug,
        title: targetStep.title,
        phase: targetStep.phase,
        phaseNumber: targetStep.phaseNumber,
        completed: targetStep.completed,
      },
      tasks: targetStep.tasks,
      formData: targetStep.formData,
    };

    try {
      const res = await fetch('/api/webhook-proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: targetStep.webhookUrl,
          method: targetStep.webhookMethod || 'POST',
          headers: state.globalN8nConfig.defaultHeaders || {},
          payload: payloadToDeliver,
        }),
      });

      const proxyResult = await res.json();

      const newLog: WebhookLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        stepId,
        timestamp: new Date().toISOString(),
        url: targetStep.webhookUrl,
        method: targetStep.webhookMethod || 'POST',
        status: proxyResult.status || 500,
        ok: !!proxyResult.ok,
        durationMs: proxyResult.durationMs || 0,
        requestPayload: payloadToDeliver,
        responseHeaders: proxyResult.headers,
        responseData: proxyResult.data || proxyResult.error || 'No content',
        error: proxyResult.error,
      };

      setState((prev) => ({
        ...prev,
        steps: prev.steps.map((step) => {
          if (step.id === stepId) {
            return {
              ...step,
              lastWebhookStatus: {
                ok: newLog.ok,
                timestamp: newLog.timestamp,
                status: newLog.status,
              },
            };
          }
          return step;
        }),
        webhookLogs: [newLog, ...prev.webhookLogs],
      }));

      return newLog;
    } catch (err: any) {
      console.error('Webhook trigger exception:', err);
      const errorLog: WebhookLog = {
        id: `log-${Date.now()}`,
        stepId,
        timestamp: new Date().toISOString(),
        url: targetStep.webhookUrl,
        method: targetStep.webhookMethod || 'POST',
        status: 500,
        ok: false,
        durationMs: 0,
        requestPayload: payloadToDeliver,
        responseData: err?.message || 'Proxy call failed',
        error: err?.message,
      };

      setState((prev) => ({
        ...prev,
        webhookLogs: [errorLog, ...prev.webhookLogs],
      }));

      return errorLog;
    }
  };

  const handleUpdateFullState = (newState: WorkflowProjectState) => {
    setState(newState);
  };

  const handleSaveN8nConfig = (newConfig: GlobalN8nConfig) => {
    setState((prev) => {
      // Auto-update step webhook URLs if base URL changed
      const updatedSteps = prev.steps.map((s) => {
        if (newConfig.baseUrl && !s.webhookUrl.startsWith('http')) {
          return {
            ...s,
            webhookUrl: `${newConfig.baseUrl.replace(/\/$/, '')}/${s.slug}`,
          };
        }
        return s;
      });

      return {
        ...prev,
        globalN8nConfig: newConfig,
        steps: updatedSteps,
      };
    });
  };

  const handleReset = () => {
    if (window.confirm('Reset all workflow data and tasks to default configuration?')) {
      const defaults = resetWorkflowState();
      setState(defaults);
    }
  };

  const currentStep = state.steps.find((s) => s.id === state.currentStepId) || state.steps[0];

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-slate-100 font-sans selection:bg-cyan-500 selection:text-white pb-16">
      {/* Header Bar */}
      <Header
        state={state}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
        onOpenN8nSettings={() => setIsN8nSettingsOpen(true)}
        onOpenPhaseOverview={() => setIsPhaseOverviewOpen(true)}
        onResetState={handleReset}
        onSelectStep={handleSelectStep}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 pt-2">
        {/* Top Stepper Timeline Bar matching screenshot */}
        <StepperHeader
          steps={state.steps}
          currentStepId={state.currentStepId}
          onSelectStep={handleSelectStep}
        />

        {/* Active Step Content Workspace */}
        <StepContent
          step={currentStep}
          totalSteps={state.steps.length}
          globalConfig={state.globalN8nConfig}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onToggleStepComplete={handleToggleStepComplete}
          onUpdateFormData={handleUpdateFormData}
          onUpdateStepWebhook={handleUpdateStepWebhook}
          onTriggerWebhook={handleTriggerWebhook}
          onSelectStep={handleSelectStep}
          logs={state.webhookLogs}
        />
      </main>

      {/* Modals */}
      <JsonConfigModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        state={state}
        onUpdateFullState={handleUpdateFullState}
      />

      <N8nSettingsModal
        isOpen={isN8nSettingsOpen}
        onClose={() => setIsN8nSettingsOpen(false)}
        config={state.globalN8nConfig}
        onSaveConfig={handleSaveN8nConfig}
      />

      <PhaseOverview
        isOpen={isPhaseOverviewOpen}
        onClose={() => setIsPhaseOverviewOpen(false)}
        steps={state.steps}
        onSelectStep={handleSelectStep}
      />
    </div>
  );
}
