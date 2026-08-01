export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface StepField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'tags' | 'code';
  placeholder?: string;
  options?: string[];
  defaultValue?: string;
}

export interface WebhookLog {
  id: string;
  stepId: number;
  timestamp: string;
  url: string;
  method: string;
  status: number | string;
  ok: boolean;
  durationMs: number;
  requestPayload: any;
  responseHeaders?: Record<string, string>;
  responseData?: any;
  error?: string;
}

export interface WorkflowStep {
  id: number;
  slug: string;
  title: string;
  phase: string;
  phaseNumber: number;
  summary: string;
  description: string;
  illustrationUrl?: string;
  webhookUrl: string;
  webhookMethod: 'POST' | 'GET' | 'PUT';
  customHeaders?: Record<string, string>;
  tasks: TaskItem[];
  fields: StepField[];
  formData: Record<string, any>;
  completed: boolean;
  lastWebhookStatus?: {
    ok: boolean;
    timestamp: string;
    status: number | string;
  };
}

export interface GlobalN8nConfig {
  baseUrl: string;
  defaultHeaders: Record<string, string>;
  autoTriggerOnComplete: boolean;
}

export interface WorkflowProjectState {
  projectName: string;
  projectDescription: string;
  version: string;
  globalN8nConfig: GlobalN8nConfig;
  currentStepId: number;
  steps: WorkflowStep[];
  webhookLogs: WebhookLog[];
}
