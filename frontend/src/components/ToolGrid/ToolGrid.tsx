import './ToolGrid.css'

interface ToolGridProps {
  children: React.ReactNode
}

export default function ToolGrid({ children }: ToolGridProps) {
  return <div className="tool-grid">{children}</div>
}