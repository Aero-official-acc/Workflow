import { WorkflowProjectState } from "../types";
import defaultConfig from "./workflowConfig.json";

const STORAGE_KEY = "project_discovery_intake_state_v2";

export function getInitialWorkflowState(): WorkflowProjectState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.steps) && parsed.steps.length === 3) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Failed to load project discovery state from localStorage, using default:", err);
  }
  return defaultConfig as unknown as WorkflowProjectState;
}

export function saveWorkflowState(state: WorkflowProjectState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save workflow state to localStorage:", err);
  }
}

export function resetWorkflowState(): WorkflowProjectState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("Failed to reset workflow state:", err);
  }
  return defaultConfig as unknown as WorkflowProjectState;
}
