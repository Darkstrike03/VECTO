'use client'
import { useEffect, useRef } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { ToolType, LayerMeta } from '@/lib/types'

const CANVAS_W = 1280
const CANVAS_H = 800

// Palette for auto-colouring new shapes
const PALETTE = ['#FFE033', '#FF6B9D', '#6BBCFF', '#6BFF9A', '#B86BFF', '#FF9F33', '#FFFFFF', '#E0E0E0']
let paletteIdx = 0
function nextColor() { return PALETTE[paletteIdx++ % PALETTE.length] }
function uid() { return `vecto-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }

interface CanvasEditorProps {
  projectId: string
}

export default function CanvasEditor({ projectId }: CanvasEditorProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null)
  const fabricRef   = useRef<any>(null)

  const { setCanvasInstance, setSelectedObjectId, setLayers, activeTool, setActiveTool } = useEditorStore()

  // ── Mirror fabric object list → Zustand layers ────────────────────────────
  function syncLayers(canvas: any) {
    const objs: any[] = canvas.getObjects()
    const layers: LayerMeta[] = [...objs].reverse().map((obj) => ({
      id:          obj.data?.id   || '',
      name:        obj.data?.name || obj.type,
      elementType: obj.data?.elementType || 'div',
      visible:     obj.visible !== false,
      locked:      !!(obj.lockMovementX && obj.lockMovementY),
      fabricType:  obj.type,
    }))
    setLayers(layers)
  }

  // ── Keep active tool cursor in sync after canvas is ready ─────────────────
  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return
    if (activeTool === 'select') {
      canvas.isDrawingMode  = false
      canvas.selection      = true
      canvas.skipTargetFind = false   // let Fabric find & interact with objects
      canvas.defaultCursor  = 'default'
      canvas.hoverCursor    = 'move'
    } else {
      canvas.isDrawingMode  = false
      canvas.selection      = false
      // KEY FIX: prevent Fabric from finding objects under cursor so it can't
      // start a move/resize interaction that fights our draw handler
      canvas.skipTargetFind = true
      canvas.defaultCursor  = 'crosshair'
      canvas.hoverCursor    = 'crosshair'
    }
  }, [activeTool])

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Ignore when user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const canvas = fabricRef.current
      if (!canvas) return

      switch (e.key) {
        case 'v': case 'V': useEditorStore.getState().setActiveTool('select');   break
        case 'r': case 'R': useEditorStore.getState().setActiveTool('rect');     break
        case 'o': case 'O': useEditorStore.getState().setActiveTool('circle');   break
        case 't': case 'T': useEditorStore.getState().setActiveTool('text');     break
        case 'l': case 'L': useEditorStore.getState().setActiveTool('line');     break
        case 'b': case 'B': useEditorStore.getState().setActiveTool('button');   break
        case 'i': case 'I': useEditorStore.getState().setActiveTool('image');    break
        case 'Delete':
        case 'Backspace': {
          const active = canvas.getActiveObjects()
          if (active.length) {
            canvas.remove(...active)
            canvas.discardActiveObject()
            canvas.renderAll()
          }
          break
        }
        case 'Escape':
          canvas.discardActiveObject()
          canvas.renderAll()
          useEditorStore.getState().setActiveTool('select')
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // ── Main canvas initialisation ────────────────────────────────────────────
  useEffect(() => {
    let isMounted = true

    import('fabric').then((fab) => {
      if (!isMounted || !canvasElRef.current) return

      const {
        Canvas: FabricCanvas,
        Rect,
        Ellipse,
        Triangle,
        Line,
        Textbox,
        FabricText,
      } = fab as any

      const canvas = new FabricCanvas(canvasElRef.current, {
        width:                   CANVAS_W,
        height:                  CANVAS_H,
        backgroundColor:         '#ffffff',
        preserveObjectStacking:  true,
        selection:               true,
        stopContextMenu:         true,
        fireRightClick:          false,
      })
      fabricRef.current = canvas
      setCanvasInstance(canvas)

      // ── Auto-save & restore ─────────────────────────────────────────────
      const STORAGE_KEY = `vecto-canvas-${projectId}`
      try {
        const saved = localStorage.getItem(STORAGE_KEY)
        if (saved) {
          canvas.loadFromJSON(JSON.parse(saved)).then(() => {
            canvas.renderAll()
            syncLayers(canvas)
          })
        }
      } catch { /* ignore parse errors */ }

      let saveTimer: ReturnType<typeof setTimeout>
      function scheduleAutoSave() {
        clearTimeout(saveTimer)
        saveTimer = setTimeout(() => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(canvas.toJSON(['data'])))
          } catch { /* quota exceeded — ignore */ }
        }, 800)
      }

      // ── Selection events ────────────────────────────────────────────────
      canvas.on('selection:created', (e: any) => {
        const obj = e.selected?.[0]
        setSelectedObjectId(obj?.data?.id ?? null)
      })
      canvas.on('selection:updated', (e: any) => {
        const obj = e.selected?.[0]
        setSelectedObjectId(obj?.data?.id ?? null)
      })
      canvas.on('selection:cleared', () => setSelectedObjectId(null))

      // ── Sync layers on every change ─────────────────────────────────────
      canvas.on('object:added',    () => { syncLayers(canvas); scheduleAutoSave() })
      canvas.on('object:removed',  () => { syncLayers(canvas); scheduleAutoSave() })
      canvas.on('object:modified', () => { syncLayers(canvas); scheduleAutoSave() })

      // ── Drawing state ───────────────────────────────────────────────────
      let drawing   = false
      let startX    = 0
      let startY    = 0
      let current: any = null

      canvas.on('mouse:down', (opt: any) => {
        const { activeTool: tool, fillColor, strokeColor, strokeWidth: sw, borderRadius: rx }
          = useEditorStore.getState()

        if (tool === 'select') return

        drawing = true
        // absolutePointer = scene coords (correct for placing objects); fallback
        // chain covers Fabric v6 / v7 naming differences
        const ptr = opt.absolutePointer ?? opt.scenePoint ?? opt.pointer
        startX = ptr.x
        startY = ptr.y

        const count = canvas.getObjects().length + 1
        const id    = uid()
        const fill  = fillColor
        const stroke = strokeColor

        if (tool === 'rect') {
          current = new Rect({ left: startX, top: startY, width: 1, height: 1, fill, stroke, strokeWidth: sw, rx, ry: rx, selectable: false, evented: false })
          current.data = { id, name: `Rectangle ${count}`, elementType: 'div', content: '' }
          canvas.add(current)

        } else if (tool === 'button') {
          current = new Rect({ left: startX, top: startY, width: 1, height: 1, fill: fill === '#FFE033' ? '#6BBCFF' : fill, stroke, strokeWidth: sw, rx: rx || 4, ry: rx || 4, selectable: false, evented: false })
          current.data = { id, name: `Button ${count}`, elementType: 'button', content: 'Click Me' }
          canvas.add(current)

        } else if (tool === 'circle') {
          current = new Ellipse({ left: startX, top: startY, rx: 1, ry: 1, fill, stroke, strokeWidth: sw, selectable: false, evented: false })
          current.data = { id, name: `Ellipse ${count}`, elementType: 'div', content: '' }
          canvas.add(current)

        } else if (tool === 'triangle') {
          current = new Triangle({ left: startX, top: startY, width: 1, height: 1, fill, stroke, strokeWidth: sw, selectable: false, evented: false })
          current.data = { id, name: `Triangle ${count}`, elementType: 'div', content: '' }
          canvas.add(current)

        } else if (tool === 'line') {
          current = new Line([startX, startY, startX, startY], { stroke: stroke, strokeWidth: Math.max(sw, 2), selectable: false, evented: false })
          current.data = { id, name: `Line ${count}`, elementType: 'div', content: '' }
          canvas.add(current)

        } else if (tool === 'image') {
          current = new Rect({ left: startX, top: startY, width: 1, height: 1, fill: '#e8e8e8', stroke: '#000', strokeWidth: 2, selectable: false, evented: false })
          current.data = { id, name: `Image ${count}`, elementType: 'img', content: '', alt: 'Image' }
          canvas.add(current)

        } else if (tool === 'text') {
          // Text: single click — don't track drag
          drawing = false
          current = null
          const text = new Textbox('Text Here', {
            left:   startX, top: startY,
            width:  200,
            fontSize:   24,
            fontFamily: 'Arial',
            fontWeight: 'normal',
            fill:       stroke,
            editable:   true,
          })
          text.data = { id, name: `Text ${count}`, elementType: 'p', content: 'Text Here' }
          canvas.add(text)
          canvas.setActiveObject(text)
          text.enterEditing()
          canvas.renderAll()
          useEditorStore.getState().setActiveTool('select')
        }
      })

      canvas.on('mouse:move', (opt: any) => {
        if (!drawing || !current) return
        const { activeTool: tool } = useEditorStore.getState()
        const ptr = opt.absolutePointer ?? opt.scenePoint ?? opt.pointer
        const dw  = Math.abs(ptr.x - startX)
        const dh  = Math.abs(ptr.y - startY)
        const l   = Math.min(ptr.x, startX)
        const t   = Math.min(ptr.y, startY)

        if (tool === 'rect' || tool === 'button' || tool === 'image') {
          current.set({ left: l, top: t, width: Math.max(dw, 2), height: Math.max(dh, 2) })
        } else if (tool === 'circle') {
          current.set({ left: l, top: t, rx: Math.max(dw / 2, 1), ry: Math.max(dh / 2, 1) })
        } else if (tool === 'triangle') {
          current.set({ left: l, top: t, width: Math.max(dw, 2), height: Math.max(dh, 2) })
        } else if (tool === 'line') {
          current.set({ x2: ptr.x, y2: ptr.y })
        }
        canvas.renderAll()
      })

      canvas.on('mouse:up', () => {
        if (!drawing || !current) return
        drawing = false
        current.set({ selectable: true, evented: true })
        current.setCoords()
        canvas.setActiveObject(current)
        canvas.renderAll()
        current = null
        // Re-enable target finding immediately so the freshly-drawn shape can
        // be selected right away; the cursor-sync effect will also update
        // once setActiveTool triggers a re-render.
        canvas.skipTargetFind = false
        canvas.selection      = true
        useEditorStore.getState().setActiveTool('select')
      })
    })

    return () => {
      isMounted = false
      fabricRef.current?.dispose()
      fabricRef.current = null
      setCanvasInstance(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  return (
    <div className="flex-1 overflow-auto bg-[#d4d4d4] flex items-start justify-start p-10 min-h-0">
      {/* Drop shadow for the canvas "page" */}
      <div
        className="bg-white border-[3px] border-black shrink-0"
        style={{ boxShadow: '8px 8px 0px 0px #000000', width: CANVAS_W, height: CANVAS_H }}
      >
        <canvas ref={canvasElRef} />
      </div>
    </div>
  )
}
