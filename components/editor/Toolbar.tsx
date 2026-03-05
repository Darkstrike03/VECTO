'use client'
import { useEditorStore } from '@/store/editorStore'
import type { ToolType } from '@/lib/types'

interface Tool {
  id: ToolType
  label: string
  icon: React.ReactNode
  shortcut: string
}

const tools: Tool[] = [
  {
    id: 'select',
    label: 'Select',
    shortcut: 'V',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4 4 7 18 3-7 7-3Z" /><path d="m11 15 7 7" />
      </svg>
    ),
  },
  {
    id: 'rect',
    label: 'Rectangle',
    shortcut: 'R',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="0" />
      </svg>
    ),
  },
  {
    id: 'circle',
    label: 'Ellipse / Circle',
    shortcut: 'O',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <ellipse cx="12" cy="12" rx="10" ry="7" />
      </svg>
    ),
  },
  {
    id: 'triangle',
    label: 'Triangle',
    shortcut: 'T',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M12 3 22 21H2Z" />
      </svg>
    ),
  },
  {
    id: 'line',
    label: 'Line',
    shortcut: 'L',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <line x1="4" y1="20" x2="20" y2="4" />
      </svg>
    ),
  },
  {
    id: 'text',
    label: 'Text',
    shortcut: 'A',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7V4h16v3" /><line x1="12" y1="4" x2="12" y2="20" /><line x1="8" y1="20" x2="16" y2="20" />
      </svg>
    ),
  },
  {
    id: 'button',
    label: 'Button',
    shortcut: 'B',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="10" rx="3" />
        <line x1="7" y1="12" x2="17" y2="12" />
      </svg>
    ),
  },
  {
    id: 'image',
    label: 'Image Placeholder',
    shortcut: 'I',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    ),
  },
]

export default function Toolbar() {
  const { activeTool, setActiveTool } = useEditorStore()

  return (
    <div className="w-14 flex flex-col items-center py-3 gap-1 border-r-[3px] border-black bg-[#FFFEF2] z-10">
      {tools.map((tool) => {
        const active = activeTool === tool.id
        return (
          <button
            key={tool.id}
            title={`${tool.label}  [${tool.shortcut}]`}
            onClick={() => setActiveTool(tool.id)}
            className={`
              w-10 h-10 flex items-center justify-center border-[2px] border-black
              transition-all duration-75 cursor-pointer
              ${active
                ? 'bg-[#FFE033] shadow-[2px_2px_0px_0px_#000]'
                : 'bg-white hover:bg-[#fff9d6] shadow-[2px_2px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000] hover:-translate-x-[1px] hover:-translate-y-[1px]'
              }
            `}
          >
            {tool.icon}
          </button>
        )
      })}

      {/* Divider */}
      <div className="w-8 border-t-[2px] border-black my-1" />

      {/* Keyboard hint */}
      <div className="text-[9px] font-bold text-center text-black/40 leading-tight px-1">
        {tools.map((t) => (
          <div key={t.id}>{t.shortcut}</div>
        )).slice(0, 0)}
      </div>
    </div>
  )
}
