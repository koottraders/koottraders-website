export type MacroObservation = {
  id: string;
  label: string;
  value: number;
  unit: string;
  date: string;
};
export type MacroState = {
  status: "connected" | "partial" | "unavailable";
  retrievedAt: string | null;
  observations: MacroObservation[];
  message: string | null;
};
export const WORKER_MACRO_ENDPOINT: string;
export function parseMacroPayload(payload: unknown, options?: { now?: number; maxResponseAgeMs?: number }): MacroState;
export function unavailableMacroState(message?: string): MacroState;
export function parseMacroHttpResponse(response: Response, options?: { now?: number; maxResponseAgeMs?: number }): Promise<MacroState>;
