'use client'
import { useEffect, useState } from 'react'
import { useEditorStore } from '@/store/editorStore'
import type { ElementType } from '@/lib/types'

const ELEMENT_TYPES: { value: ElementType; label: string }[] = [
  { value: 'div',     label: '<div> Container'    },
  { value: 'section', label: '<section>'          },
  { value: 'header',  label: '<header>'           },
  { value: 'footer',  label: '<footer>'           },
  { value: 'nav',     label: '<nav> Navigation'   },
  { value: 'main',    label: '<main>'             },
  { value: 'article', label: '<article>'          },
  { value: 'aside',   label: '<aside> Sidebar'    },
  { value: 'h1',      label: '<h1> Heading 1'     },
  { value: 'h2',      label: '<h2> Heading 2'     },
  { value: 'h3',      label: '<h3> Heading 3'     },
  { value: 'p',       label: '<p> Paragraph'      },
  { value: 'span',    label: '<span> Inline'      },
  { value: 'button',  label: '<button>'           },
  { value: 'a',       label: '<a> Link'           },
  { value: 'input',   label: '<input> Field'      },
  { value: 'img',     label: '<img> Image'        },
  { value: 'ul',      label: '<ul> List'          },
]

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-bold uppercase tracking-widest text-black/50 mb-1">{children}</p>
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <Label>{label}</Label>
      {children}
    </div>
  )
}

export default function PropertiesPanel() {
  const {
    canvasInstance,
    selectedObjectId,
    fillColor, setFillColor,
    strokeColor, setStrokeColor,
    strokeWidth, setStrokeWidth,
    borderRadius, setBorderRadius,
    opacity, setOpacity,
  } = useEditorStore()

  // Local state mirrors the selected object
  const [localFill,         setLocalFill]         = useState(fillColor)
  const [localStroke,       setLocalStroke]       = useState(strokeColor)
  const [localStrokeWidth,  setLocalStrokeWidth]  = useState(strokeWidth)
  const [localBorderRadius, setLocalBorderRadius] = useState(borderRadius)
  const [localOpacity,      setLocalOpacity]      = useState(opacity)
  const [localElementType,  setLocalElementType]  = useState<ElementType>('div')
  const [localName,         setLocalName]         = useState('')
  const [localContent,      setLocalContent]      = useState('')
  const [localHref,         setLocalHref]         = useState('')
  const [localFontSize,     setLocalFontSize]     = useState(16)
  const [localFontBold,     setLocalFontBold]     = useState(false)
  const [shapeW,            setShapeW]            = useState(0)
  const [shapeH,            setShapeH]            = useState(0)
  const [shapeX,            setShapeX]            = useState(0)
  const [shapeY,            setShapeY]            = useState(0)

  // Sync local state when selection changes
  useEffect(() => {
    if (!canvasInstance || !selectedObjectId) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === selectedObjectId)
    if (!obj) return

    const d = obj.data || {}
    setLocalFill(          obj.fill         || '#ffffff')
    setLocalStroke(        obj.stroke       || '#000000')
    setLocalStrokeWidth(   obj.strokeWidth  || 0)
    setLocalBorderRadius(  obj.rx           || 0)
    setLocalOpacity(       obj.opacity      !== undefined ? obj.opacity : 1)
    setLocalElementType(   d.elementType    || 'div')
    setLocalName(          d.name           || '')
    setLocalContent(       d.content        || obj.text || '')
    setLocalHref(          d.href           || '')
    setLocalFontSize(      obj.fontSize     || 16)
    setLocalFontBold(      obj.fontWeight === 'bold' || obj.fontWeight === 700)
    setShapeW(Math.round((obj.width  || 0) * (obj.scaleX || 1)))
    setShapeH(Math.round((obj.height || 0) * (obj.scaleY || 1)))
    setShapeX(Math.round(obj.left || 0))
    setShapeY(Math.round(obj.top  || 0))
  }, [selectedObjectId, canvasInstance])

  function applyToCanvas(updates: Record<string, unknown>) {
    if (!canvasInstance || !selectedObjectId) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === selectedObjectId)
    if (!obj) return
    obj.set(updates)
    obj.setCoords()
    canvasInstance.renderAll()
  }

  function applyData(updates: Partial<{ elementType: ElementType; name: string; content: string; href: string }>) {
    if (!canvasInstance || !selectedObjectId) return
    const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === selectedObjectId)
    if (!obj) return
    obj.data = { ...(obj.data || {}), ...updates }
    canvasInstance.renderAll()
  }

  const hasSelection = !!selectedObjectId && !!canvasInstance

  return (
    <aside className="w-64 border-l-[3px] border-black bg-white flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b-[3px] border-black bg-[#FFE033]">
        <h2 className="font-black text-sm uppercase tracking-wider">Properties</h2>
      </div>

      {!hasSelection ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="w-12 h-12 border-[3px] border-black bg-[#f0f0f0] flex items-center justify-center shadow-[3px_3px_0px_0px_#000]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          </div>
          <p className="text-xs font-bold text-black/50 leading-snug">
            Select a shape on the<br />canvas to edit it
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          {/* Name */}
          <Row label="Shape Name">
            <input
              className="neo-input text-sm"
              value={localName}
              onChange={(e) => { setLocalName(e.target.value); applyData({ name: e.target.value }) }}
            />
          </Row>

          {/* Element type */}
          <Row label="HTML Element">
            <select
              className="neo-input text-sm cursor-pointer"
              value={localElementType}
              onChange={(e) => {
                const v = e.target.value as ElementType
                setLocalElementType(v)
                applyData({ elementType: v })
              }}
            >
              {ELEMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Row>

          {/* Content text */}
          <Row label="Text Content">
            <input
              className="neo-input text-sm"
              placeholder="Inner text…"
              value={localContent}
              onChange={(e) => {
                setLocalContent(e.target.value)
                applyData({ content: e.target.value })
                // Also update Fabric text if applicable
                if (!canvasInstance || !selectedObjectId) return
                const obj = canvasInstance.getObjects().find((o: any) => o.data?.id === selectedObjectId)
                if (obj?.type === 'textbox' || obj?.type === 'i-text') {
                  obj.set('text', e.target.value)
                  canvasInstance.renderAll()
                }
              }}
            />
          </Row>

          {/* Href (for <a>) */}
          {localElementType === 'a' && (
            <Row label="Link (href)">
              <input
                className="neo-input text-sm"
                placeholder="https://…"
                value={localHref}
                onChange={(e) => { setLocalHref(e.target.value); applyData({ href: e.target.value }) }}
              />
            </Row>
          )}

          {/* Divider */}
          <div className="border-t-[2px] border-black my-3" />

          {/* Fill */}
          <Row label="Fill Color">
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={localFill.startsWith('#') ? localFill : '#ffffff'}
                onChange={(e) => {
                  setLocalFill(e.target.value)
                  setFillColor(e.target.value)
                  applyToCanvas({ fill: e.target.value })
                }}
                className="w-10 h-10 border-[3px] border-black cursor-pointer"
              />
              <input
                className="neo-input text-sm flex-1"
                value={localFill}
                onChange={(e) => { setLocalFill(e.target.value); setFillColor(e.target.value); applyToCanvas({ fill: e.target.value }) }}
              />
            </div>
          </Row>

          {/* Stroke */}
          <Row label="Border Color">
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={localStroke.startsWith('#') ? localStroke : '#000000'}
                onChange={(e) => {
                  setLocalStroke(e.target.value)
                  setStrokeColor(e.target.value)
                  applyToCanvas({ stroke: e.target.value })
                }}
                className="w-10 h-10 border-[3px] border-black cursor-pointer"
              />
              <input
                className="neo-input text-sm flex-1"
                value={localStroke}
                onChange={(e) => { setLocalStroke(e.target.value); setStrokeColor(e.target.value); applyToCanvas({ stroke: e.target.value }) }}
              />
            </div>
          </Row>

          {/* Stroke width */}
          <Row label={`Border Width: ${localStrokeWidth}px`}>
            <input
              type="range" min="0" max="20"
              value={localStrokeWidth}
              onChange={(e) => {
                const v = Number(e.target.value)
                setLocalStrokeWidth(v)
                setStrokeWidth(v)
                applyToCanvas({ strokeWidth: v })
              }}
              className="w-full accent-black"
            />
          </Row>

          {/* Border radius */}
          <Row label={`Border Radius: ${localBorderRadius}px`}>
            <input
              type="range" min="0" max="200"
              value={localBorderRadius}
              onChange={(e) => {
                const v = Number(e.target.value)
                setLocalBorderRadius(v)
                setBorderRadius(v)
                applyToCanvas({ rx: v, ry: v })
              }}
              className="w-full accent-black"
            />
          </Row>

          {/* Opacity */}
          <Row label={`Opacity: ${Math.round(localOpacity * 100)}%`}>
            <input
              type="range" min="0" max="1" step="0.01"
              value={localOpacity}
              onChange={(e) => {
                const v = Number(e.target.value)
                setLocalOpacity(v)
                setOpacity(v)
                applyToCanvas({ opacity: v })
              }}
              className="w-full accent-black"
            />
          </Row>

          {/* Font size (for text elements) */}
          <Row label={`Font Size: ${localFontSize}px`}>
            <input
              type="range" min="8" max="120"
              value={localFontSize}
              onChange={(e) => {
                const v = Number(e.target.value)
                setLocalFontSize(v)
                applyToCanvas({ fontSize: v })
              }}
              className="w-full accent-black"
            />
          </Row>

          {/* Font Bold */}
          <Row label="Font Weight">
            <button
              onClick={() => {
                const bold = !localFontBold
                setLocalFontBold(bold)
                applyToCanvas({ fontWeight: bold ? 'bold' : 'normal' })
              }}
              className={`neo-btn text-xs px-3 py-1 ${localFontBold ? 'bg-black text-white' : 'bg-white text-black'}`}
            >
              {localFontBold ? 'Bold ✓' : 'Normal'}
            </button>
          </Row>

          {/* Divider */}
          <div className="border-t-[2px] border-black my-3" />

          {/* Dimensions (read-only info) */}
          <Row label="Dimensions">
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="border-[2px] border-black bg-[#f9f9f0] px-2 py-1"><span className="font-bold">W</span> {shapeW}px</div>
              <div className="border-[2px] border-black bg-[#f9f9f0] px-2 py-1"><span className="font-bold">H</span> {shapeH}px</div>
              <div className="border-[2px] border-black bg-[#f9f9f0] px-2 py-1"><span className="font-bold">X</span> {shapeX}px</div>
              <div className="border-[2px] border-black bg-[#f9f9f0] px-2 py-1"><span className="font-bold">Y</span> {shapeY}px</div>
            </div>
          </Row>
        </div>
      )}
    </aside>
  )
}
