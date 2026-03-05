'use client'
import { useEditorStore } from '@/store/editorStore'
import dynamic from 'next/dynamic'
import TopBar from './TopBar'
import Toolbar from './Toolbar'
import PropertiesPanel from './PropertiesPanel'
import LayersPanel from './LayersPanel'
import CodePreview from './CodePreview'

// Canvas must be client-only (uses Fabric.js / browser APIs)
const CanvasEditor = dynamic(() => import('./Canvas'), { ssr: false })

interface EditorLayoutProps {
  projectId: string
}

export default function EditorLayout({ projectId }: EditorLayoutProps) {
  const { showCodePreview, showLayersPanel } = useEditorStore()

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#FFFEF2]">
      {/* ── Top Bar ──────────────────────────────────────────────── */}
      <TopBar />

      {/* ── Main area ─────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Tool icon strip */}
        <Toolbar />

        {/* Layers panel (toggleable) */}
        {showLayersPanel && <LayersPanel />}

        {/* Canvas (grows to fill remaining space) */}
        <CanvasEditor projectId={projectId} />

        {/* Properties panel */}
        <PropertiesPanel />
      </div>

      {/* ── Code Preview (bottom drawer) ──────────────────────────── */}
      {showCodePreview && <CodePreview />}
    </div>
  )
}
