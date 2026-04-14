import { ToolInstance, ToolType } from '../../tools/registry'
import { TOOL_REGISTRY } from '../../tools/registry'
import './ToolSlot.css'

interface ToolSlotProps {
  tool: ToolInstance | null
  onRemove: (id: string) => void
}

export default function ToolSlot({ tool, onRemove }: ToolSlotProps) {
  if (!tool) {
    return <div className="tool-slot empty" />
  }

  const ToolComponent = TOOL_REGISTRY[tool.type]?.component

  if (!ToolComponent) {
    return <div className="tool-slot empty" />
  }

  return (
    <div className="tool-slot">
      <button
        className="slot-delete"
        onClick={() => onRemove(tool.id)}
        title="Delete"
      >
        🗑
      </button>
      <ToolComponent />
    </div>
  )
}