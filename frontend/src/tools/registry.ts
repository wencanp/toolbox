import Timer from './Timer'

export interface ToolDefinition {
  component: React.ComponentType<any>
  defaultState: object
  icon: string
}

export const TOOL_REGISTRY: Record<string, ToolDefinition> = {
  timer: {
    component: Timer,
    defaultState: {},
    icon: '⏱',
  },
}

export type ToolType = keyof typeof TOOL_REGISTRY