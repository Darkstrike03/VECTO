'use client'
import { create } from 'zustand'
import type { ToolType, LayerMeta } from '@/lib/types'

interface EditorStore {
  // ── Active drawing tool ──────────────────────────────────────────────────
  activeTool: ToolType
  setActiveTool: (tool: ToolType) => void

  // ── Default colors/styles for new shapes ────────────────────────────────
  fillColor: string
  strokeColor: string
  strokeWidth: number
  borderRadius: number
  opacity: number
  setFillColor: (c: string) => void
  setStrokeColor: (c: string) => void
  setStrokeWidth: (w: number) => void
  setBorderRadius: (r: number) => void
  setOpacity: (o: number) => void

  // ── Fabric.js canvas instance (non-serialisable) ─────────────────────────
  canvasInstance: any | null
  setCanvasInstance: (canvas: any | null) => void

  // ── Selected shape id ────────────────────────────────────────────────────
  selectedObjectId: string | null
  setSelectedObjectId: (id: string | null) => void

  // ── Layers panel mirror ──────────────────────────────────────────────────
  layers: LayerMeta[]
  setLayers: (layers: LayerMeta[]) => void

  // ── Project metadata ─────────────────────────────────────────────────────
  projectName: string
  projectId: string
  setProjectName: (name: string) => void
  setProjectId: (id: string) => void

  // ── UI state ─────────────────────────────────────────────────────────────
  showCodePreview: boolean
  toggleCodePreview: () => void
  activeCodeTab: 'html' | 'css' | 'js'
  setActiveCodeTab: (tab: 'html' | 'css' | 'js') => void
  showLayersPanel: boolean
  toggleLayersPanel: () => void
}

export const useEditorStore = create<EditorStore>((set) => ({
  activeTool: 'select',
  setActiveTool: (tool) => set({ activeTool: tool }),

  fillColor: '#FFE033',
  strokeColor: '#000000',
  strokeWidth: 2,
  borderRadius: 0,
  opacity: 1,
  setFillColor: (c) => set({ fillColor: c }),
  setStrokeColor: (c) => set({ strokeColor: c }),
  setStrokeWidth: (w) => set({ strokeWidth: w }),
  setBorderRadius: (r) => set({ borderRadius: r }),
  setOpacity: (o) => set({ opacity: o }),

  canvasInstance: null,
  setCanvasInstance: (canvas) => set({ canvasInstance: canvas }),

  selectedObjectId: null,
  setSelectedObjectId: (id) => set({ selectedObjectId: id }),

  layers: [],
  setLayers: (layers) => set({ layers }),

  projectName: 'Untitled Project',
  projectId: '',
  setProjectName: (name) => set({ projectName: name }),
  setProjectId: (id) => set({ projectId: id }),

  showCodePreview: false,
  toggleCodePreview: () => set((s) => ({ showCodePreview: !s.showCodePreview })),
  activeCodeTab: 'html',
  setActiveCodeTab: (tab) => set({ activeCodeTab: tab }),
  showLayersPanel: true,
  toggleLayersPanel: () => set((s) => ({ showLayersPanel: !s.showLayersPanel })),
}))
