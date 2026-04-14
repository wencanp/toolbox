import { ToolType, TOOL_REGISTRY } from '../../tools/registry'
import './Navbar.css'

interface NavbarProps {
  onToolSelect: (type: ToolType) => void
}

export default function Navbar({ onToolSelect }: NavbarProps) {
  return (
    <nav className="navbar">
      {Object.entries(TOOL_REGISTRY).map(([type, def]) => (
        <button
          key={type}
          className="navbar-item"
          title={type}
          onClick={() => onToolSelect(type as ToolType)}
        >
          {def.icon}
        </button>
      ))}
    </nav>
  )
}