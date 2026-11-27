export type FieldErrors = Record<string, string[] | undefined>;

export type ActionState =
  | { status: "idle" }
  | { status: "success"; message: string; at: number; data?: Record<string, string> }
  | { status: "error"; message: string; fieldErrors?: FieldErrors; at: number }
  | { status: "step_up"; at: number };

export const idleState: ActionState = { status: "idle" };

export function ok(message: string, data?: Record<string, string>): ActionState {
  return { status: "success", message, at: Date.now(), ...(data && { data }) };
}

export function fail(message: string, fieldErrors?: FieldErrors): ActionState {
  return { status: "error", message, at: Date.now(), ...(fieldErrors && { fieldErrors }) };
}

export function stepUpRequired(): ActionState {
  return { status: "step_up", at: Date.now() };
}

export function fieldError(state: ActionState, name: string): string | undefined {
  return state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined;
}
