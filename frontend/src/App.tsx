import { useState, useEffect } from 'react'
import Navbar from './components/Navbar/Navbar'
import ToolGrid from './components/ToolGrid/ToolGrid'
import ToolSlot from './components/ToolSlot/ToolSlot'
import { TOOL_REGISTRY, ToolType } from './tools/registry'

export interface ToolInstance {
  id: string
  type: ToolType
}

const STORAGE_KEY = 'toolbox-slots'
const MAX_SLOTS = 8

function generateId(): string {
  return crypto.randomUUID()
}

function loadFromStorage(): (ToolInstance | null)[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length <= MAX_SLOTS) {
        return parsed
      }
    }
  } catch {
    // ignore
  }
  return Array(MAX_SLOTS).fill(null)
}

export default function App() {
  const [slots, setSlots] = useState<(ToolInstance | null)[]>(() => loadFromStorage())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots))
  }, [slots])

  const addTool = (type: ToolType) => {
    setSlots((prev) => {
      const firstEmptyIndex = prev.indexOf(null)
      if (firstEmptyIndex === -1) return prev
      
      const newSlots = [...prev]
      newSlots[firstEmptyIndex] = { id: generateId(), type }
      return newSlots
    })
  }

  const removeTool = (id: string) => {
    setSlots((prev) => {
      const newSlots = [...prev]
      const index = newSlots.findIndex((slot) => slot?.id === id)
      if (index !== -1) {
        newSlots[index] = null
      }
      return newSlots
    })
  }

  return (
    <>
      <Navbar onToolSelect={addTool} />
      <main className="app-main">
        <ToolGrid>
          {slots.map((slot, index) => (
            <ToolSlot
              key={index}
              tool={slot}
              onRemove={removeTool}
            />
          ))}
        </ToolGrid>
      </main>
    </>
  )
}