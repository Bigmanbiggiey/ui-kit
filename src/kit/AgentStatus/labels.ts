export type AgentState = 'idle' | 'thinking' | 'searching' | 'listening' | 'working' | 'done' | 'error'

/** The default label for each state. */
export const AGENT_LABELS: Record<AgentState, string> = {
  idle: 'Ready',
  thinking: 'Thinking…',
  searching: 'Searching…',
  listening: 'Listening…',
  working: 'Working…',
  done: 'Done',
  error: 'Something went wrong',
}
