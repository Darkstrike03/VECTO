'use client'
import { useEditorStore } from '@/store/editorStore'
import type { ElementType } from '@/lib/types'

const ELEMENT_ICONS: Record<string, string> = {
  div:     '▭', section: '▤', header:  '⊤', footer: '⊥',
  nav:     '≡',  main:   '◫', article: '▦', aside:  '◨',
  h1: 'H1', h2: 'H2', h3: 'H3', h4: 'H4',
  p: 'P',   span: 's', a: '⇗', button: '⬡',
  input: '▱', img: '🖼', ul: '☰', li: '·',
}

function shapeIcon(fabricType: string) {
  if (fabricType === 'textbox' || fabricType === 'i-text') return 'T'
  if (fabricType === 'rect')     return '▭'
  if (fabricType === 'ellipse')  return '○'
  if (fabricType === 'circle')   return '●'
  if (fabricType === 'triangle') return '△'
  if (fabricType === 'line')     return '╱'
  if (fabricType === 'image')    return '🖼'
  return '◈'
}

export default function LayersPanel() {
  const { canvasInstance, layers, selectedObjectId, setSelectedObjectId } = useEditorStore()

  function selectLayer(id: string) {
    if (!canvasInstance) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === id)
    if (obj) {
      canvasInstance.setActiveObject(obj)
      canvasInstance.renderAll()
    }
    setSelectedObjectId(id)
  }

  function deleteLayer(id: string) {
    if (!canvasInstance) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === id)
    if (obj) {
      canvasInstance.remove(obj)
      canvasInstance.discardActiveObject()
      canvasInstance.renderAll()
    }
  }

  function toggleVisibility(id: string) {
    if (!canvasInstance) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === id)
    if (obj) {
      obj.set('visible', !obj.visible)
      canvasInstance.renderAll()
    }
  }

  function moveLayer(id: string, direction: 'up' | 'down') {
    if (!canvasInstance) return
    const objs    = canvasInstance.getObjects()
    const index   = objs.findIndex((o: any) => o.data?.id === id)
    const obj     = objs[index]
    if (!obj) return

    if (direction === 'up' && index < objs.length - 1) {
      canvasInstance.bringObjectForward(obj)
    } else if (direction === 'down' && index > 0) {
      canvasInstance.sendObjectBackwards(obj)
    }
    canvasInstance.renderAll()
  }

  return (
    <div className="w-56 border-r-[3px] border-black bg-white flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 border-b-[3px] border-black bg-[#6BBCFF] flex items-center justify-between shrink-0">
        <h2 className="font-black text-xs uppercase tracking-wider">Layers</h2>
        <span className="text-[10px] font-bold bg-black text-white px-1.5 py-0.5">{layers.length}</span>
      </div>

      {layers.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-[10px] font-bold text-black/40 text-center leading-snug uppercase tracking-wide">
            No shapes yet.<br />Draw something!
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Layers are shown top-to-bottom = last drawn on top */}
          {[...layers].map((layer) => {
            const isSelected = selectedObjectId === layer.id
            return (
              <div
                key={layer.id}
                onClick={() => selectLayer(layer.id)}
                className={`
                  flex items-center gap-1.5 px-2 py-1.5 border-b-[2px] border-black/20 cursor-pointer
                  group transition-colors
                  ${isSelected ? 'bg-[#FFE033]' : 'hover:bg-[#fff9d6]'}
                `}
              >
                {/* Shape type icon */}
                <span className="text-[10px] font-black w-5 h-5 flex items-center justify-center border-[1.5px] border-black bg-white shrink-0">
                  {shapeIcon(layer.fabricType)}
                </span>

                {/* Name */}
                <span className="flex-1 text-xs font-bold truncate min-w-0" title={layer.name}>
                  {layer.name}
                </span>

                {/* Element type badge */}
                <span className="text-[9px] font-black border-[1.5px] border-black px-1 bg-white shrink-0 hidden group-hover:block">
                  {ELEMENT_ICONS[layer.elementType] || layer.elementType}
                </span>

                {/* Actions (show on hover) */}
                <div className="flex gap-0.5 shrink-0">
                  {/* Visibility */}
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleVisibility(layer.id) }}
                    title={layer.visible ? 'Hide' : 'Show'}
                    className="w-5 h-5 border-[1.5px] border-black/0 hover:border-black flex items-center justify-center text-[10px] transition-colors"
                  >
                    {layer.visible ? '👁' : '🚫'}
                  </button>

                  {/* Move up */}
                  <button
                    onClick={(e) => { e.stopPropagation(); moveLayer(layer.id, 'up') }}
                    title="Bring forward"
                    className="w-5 h-5 border-[1.5px] border-black/0 hover:border-black flex items-center justify-center text-[10px] transition-colors"
                  >
                    ↑
                  </button>

                  {/* Move down */}
                  <button
                    onClick={(e) => { e.stopPropagation(); moveLayer(layer.id, 'down') }}
                    title="Send backward"
                    className="w-5 h-5 border-[1.5px] border-black/0 hover:border-black flex items-center justify-center text-[10px] transition-colors"
                  >
                    ↓
                  </button>

                  {/* Delete */}
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteLayer(layer.id) }}
                    title="Delete"
                    className="w-5 h-5 border-[1.5px] border-black/0 hover:border-red-600 hover:border-[1.5px] flex items-center justify-center text-[10px] transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
