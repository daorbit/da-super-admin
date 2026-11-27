const FAILURE_THRESHOLD = 3;
const OPEN_MS = 30_000;

type State = { failures: number; openUntil: number };

const states = new Map<string, State>();

export function breakerOpen(product: string) {
  const state = states.get(product);
  return Boolean(state && state.openUntil > Date.now());
}

export function recordFailure(product: string) {
  const state = states.get(product) ?? { failures: 0, openUntil: 0 };
  state.failures += 1;
  if (state.failures >= FAILURE_THRESHOLD) {
    state.openUntil = Date.now() + OPEN_MS;
    state.failures = 0;
  }
  states.set(product, state);
}

export function recordSuccess(product: string) {
  states.delete(product);
}
