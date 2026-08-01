import { WorkflowStep, WorkflowProjectState } from '../types';

export interface StepRawInputPayload {
  step: 'idea' | 'requirements' | 'user_flows';
  raw_input: Record<string, string>;
}

export interface ProjectDiscoveryCombinedPayload {
  project_discovery_payload: {
    idea: {
      problem: string;
      idea: string;
      target_users: string;
      pain_points: string;
      vision: string;
    };
    requirements: {
      features: string;
      user_actions: string;
      rules: string;
      constraints: string;
      mvp_included: string;
      mvp_excluded: string;
    };
    user_flows: {
      main_journey: string;
      entry_behavior: string;
      user_actions: string;
      system_responses: string;
      error_cases: string;
    };
  };
}

/**
 * Builds the exact step payload as required by n8n Project Discovery Layer rules
 */
export function buildStepPayload(step: WorkflowStep): StepRawInputPayload {
  const stepSlug = (step.slug.replace('-', '_') || 'idea') as 'idea' | 'requirements' | 'user_flows';
  
  if (stepSlug === 'idea') {
    return {
      step: 'idea',
      raw_input: {
        problem: String(step.formData?.problem || ''),
        idea: String(step.formData?.idea || ''),
        target_users: String(step.formData?.target_users || ''),
        pain_points: String(step.formData?.pain_points || ''),
        vision: String(step.formData?.vision || ''),
      },
    };
  }

  if (stepSlug === 'requirements') {
    return {
      step: 'requirements',
      raw_input: {
        features: String(step.formData?.features || ''),
        user_actions: String(step.formData?.user_actions || ''),
        rules: String(step.formData?.rules || ''),
        constraints: String(step.formData?.constraints || ''),
        mvp_included: String(step.formData?.mvp_included || ''),
        mvp_excluded: String(step.formData?.mvp_excluded || ''),
      },
    };
  }

  // user_flows step
  return {
    step: 'user_flows',
    raw_input: {
      main_journey: String(step.formData?.main_journey || ''),
      entry_behavior: String(step.formData?.entry_behavior || ''),
      user_actions: String(step.formData?.user_actions || ''),
      system_responses: String(step.formData?.system_responses || ''),
      error_cases: String(step.formData?.error_cases || ''),
    },
  };
}

/**
 * Builds the complete combined n8n payload containing all 3 discovery steps
 */
export function buildCombinedDiscoveryPayload(state: WorkflowProjectState): ProjectDiscoveryCombinedPayload {
  const ideaStep = state.steps.find((s) => s.slug === 'idea');
  const reqStep = state.steps.find((s) => s.slug === 'requirements');
  const flowStep = state.steps.find((s) => s.slug === 'user_flows' || s.slug === 'user-flow');

  return {
    project_discovery_payload: {
      idea: {
        problem: String(ideaStep?.formData?.problem || ''),
        idea: String(ideaStep?.formData?.idea || ''),
        target_users: String(ideaStep?.formData?.target_users || ''),
        pain_points: String(ideaStep?.formData?.pain_points || ''),
        vision: String(ideaStep?.formData?.vision || ''),
      },
      requirements: {
        features: String(reqStep?.formData?.features || ''),
        user_actions: String(reqStep?.formData?.user_actions || ''),
        rules: String(reqStep?.formData?.rules || ''),
        constraints: String(reqStep?.formData?.constraints || ''),
        mvp_included: String(reqStep?.formData?.mvp_included || ''),
        mvp_excluded: String(reqStep?.formData?.mvp_excluded || ''),
      },
      user_flows: {
        main_journey: String(flowStep?.formData?.main_journey || ''),
        entry_behavior: String(flowStep?.formData?.entry_behavior || ''),
        user_actions: String(flowStep?.formData?.user_actions || ''),
        system_responses: String(flowStep?.formData?.system_responses || ''),
        error_cases: String(flowStep?.formData?.error_cases || ''),
      },
    },
  };
}

/**
 * Generates an exportable n8n Workflow JSON template ready to import into n8n
 */
export function generateN8nWorkflowJsonTemplate(webhookPath = 'project-discovery') {
  return {
    name: "Project Discovery AI Processing Workflow",
    nodes: [
      {
        parameters: {
          httpMethod: "POST",
          path: webhookPath,
          responseMode: "lastNode",
          options: {}
        },
        type: "n8n-nodes-base.webhook",
        typeVersion: 1,
        position: [100, 300],
        id: "webhook-intake-1",
        name: "1. Webhook Intake (Data Collector)"
      },
      {
        parameters: {
          assignments: {
            assignments: [
              {
                id: "idea_data",
                name: "idea_raw",
                value: "={{ $json.body.project_discovery_payload ? $json.body.project_discovery_payload.idea : ($json.body.step === 'idea' ? $json.body.raw_input : {}) }}",
                type: "object"
              },
              {
                id: "req_data",
                name: "requirements_raw",
                value: "={{ $json.body.project_discovery_payload ? $json.body.project_discovery_payload.requirements : ($json.body.step === 'requirements' ? $json.body.raw_input : {}) }}",
                type: "object"
              },
              {
                id: "flow_data",
                name: "user_flows_raw",
                value: "={{ $json.body.project_discovery_payload ? $json.body.project_discovery_payload.user_flows : ($json.body.step === 'user_flows' ? $json.body.raw_input : {}) }}",
                type: "object"
              }
            ]
          }
        },
        type: "n8n-nodes-base.set",
        typeVersion: 2,
        position: [350, 300],
        id: "set-normalize-2",
        name: "2. Normalize Raw Intake JSON"
      },
      {
        parameters: {
          promptType: "define",
          text: "=You are an AI Product Analyst receiving structured raw project discovery intake.\n\nRAW IDEA INGESTION:\n{{ JSON.stringify($json.idea_raw, null, 2) }}\n\nRAW REQUIREMENTS INGESTION:\n{{ JSON.stringify($json.requirements_raw, null, 2) }}\n\nRAW USER FLOWS INGESTION:\n{{ JSON.stringify($json.user_flows_raw, null, 2) }}\n\nYour Role (n8n AI Layer):\n- Perform deep analysis & detect missing requirements\n- Refine user stories & business rules\n- Generate follow-up questions & technical roadmap",
          options: {}
        },
        type: "@n8n/n8n-nodes-langchain.agent",
        typeVersion: 1.6,
        position: [600, 300],
        id: "ai-agent-3",
        name: "3. n8n AI Reasoning Layer"
      },
      {
        parameters: {
          respondWith: "json",
          responseBody: "={\n  \"status\": \"success\",\n  \"message\": \"Raw project discovery intake successfully received and processed by n8n AI layer\",\n  \"timestamp\": \"{{ $now }}\"\n}"
        },
        type: "n8n-nodes-base.respondToWebhook",
        typeVersion: 1,
        position: [850, 300],
        id: "respond-4",
        name: "4. Return Response to Collector"
      }
    ],
    connections: {
      "1. Webhook Intake (Data Collector)": {
        "main": [
          [
            {
              "node": "2. Normalize Raw Intake JSON",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "2. Normalize Raw Intake JSON": {
        "main": [
          [
            {
              "node": "3. n8n AI Reasoning Layer",
              "type": "main",
              "index": 0
            }
          ]
        ]
      },
      "3. n8n AI Reasoning Layer": {
        "main": [
          [
            {
              "node": "4. Return Response to Collector",
              "type": "main",
              "index": 0
            }
          ]
        ]
      }
    }
  };
}
