'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useEditorStore } from '@/store/editorStore'
import { generateCode } from '@/lib/codeGenerator'
import { exportProject } from '@/lib/exportUtils'

export default function TopBar() {
  const {
    projectName, setProjectName,
    canvasInstance,
    toggleCodePreview, showCodePreview,
    toggleLayersPanel,
  } = useEditorStore()

  const [editing, setEditing] = useState(false)
  const [tempName, setTempName] = useState(projectName)
  const [exporting, setExporting] = useState(false)

  function handleNameSubmit() {
    const name = tempName.trim() || 'Untitled Project'
    setProjectName(name)
    setEditing(false)
  }

  function handleUndo() {
    if (!canvasInstance) return
    // Fabric.js doesn't ship built-in undo — use our history array via keyboard shortcut
    // This button triggers the same Ctrl+Z behaviour we registered in Canvas.tsx
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }))
  }

  function handleDelete() {
    if (!canvasInstance) return
    const objs = canvasInstance.getActiveObjects()
    if (objs.length) {
      canvasInstance.remove(...objs)
      canvasInstance.discardActiveObject()
      canvasInstance.renderAll()
    }
  }

  async function handleExport() {
    if (!canvasInstance) return
    setExporting(true)
    try {
      const json = canvasInstance.toJSON(['data'])
      const { html, css, js } = generateCode(json)
      await exportProject(projectName, html, css, js)
    } finally {
      setExporting(false)
    }
  }

  function handlePreview() {
    if (!canvasInstance) return
    const json = canvasInstance.toJSON(['data'])
    const { html, css } = generateCode(json)
    // Embed CSS inline for the preview window
    const fullHTML = html.replace(
      '<link rel="stylesheet" href="styles.css" />',
      `<style>${css}</style>`,
    )
    const blob = new Blob([fullHTML], { type: 'text/html' })
    const url  = URL.createObjectURL(blob)
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 5000)
  }

  return (
    <header className="h-14 flex items-center px-3 gap-3 border-b-[3px] border-black bg-[#FFE033] shrink-0">
      {/* Logo */}
      <Link href="/" className="font-black text-xl tracking-tight border-[2px] border-black bg-black text-[#FFE033] px-2 py-0.5 mr-1 hover:bg-[#111] transition-colors">
        VECTO
      </Link>

      {/* Project name */}
      <div className="flex items-center gap-1 flex-1 min-w-0">
        {editing ? (
          <input
            autoFocus
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={handleNameSubmit}
            onKeyDown={(e) => { if (e.key === 'Enter') handleNameSubmit(); if (e.key === 'Escape') setEditing(false) }}
            className="neo-input text-sm font-bold max-w-xs"
          />
        ) : (
          <button
            onClick={() => { setTempName(projectName); setEditing(true) }}
            className="text-sm font-bold border-[2px] border-black bg-white px-3 py-1 shadow-[2px_2px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000] hover:-translate-x-px hover:-translate-y-px transition-all max-w-xs truncate"
          >
            {projectName}
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Layers toggle */}
        <button
          onClick={toggleLayersPanel}
          title="Toggle Layers Panel"
          className="neo-btn bg-white text-black text-xs px-2 py-1"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m12 2 10 6.5-10 6.5L2 8.5Z"/><path d="m22 17-10 5-10-5"/><path d="m22 12-10 5-10-5"/></svg>
          Layers
        </button>

        {/* Undo */}
        <button onClick={handleUndo} title="Undo [Ctrl+Z]" className="neo-btn bg-white text-black w-8 h-8 text-xs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>
        </button>

        {/* Delete selected */}
        <button onClick={handleDelete} title="Delete Selected [Del]" className="neo-btn bg-white text-black w-8 h-8 text-xs">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>

        <div className="w-[2px] h-6 bg-black" />

        {/* Code Preview toggle */}
        <button
          onClick={toggleCodePreview}
          className={`neo-btn text-black text-xs px-3 py-1.5 ${showCodePreview ? 'bg-[#6BBCFF]' : 'bg-white'}`}
        >
          {'</>'}  Code
        </button>

        {/* Preview in browser */}
        <button onClick={handlePreview} className="neo-btn bg-[#6BFF9A] text-black text-xs px-3 py-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          Preview
        </button>

        {/* Export */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="neo-btn bg-[#B86BFF] text-white text-xs px-3 py-1.5 disabled:opacity-60"
        >
          {exporting ? (
            <span className="animate-pulse">Packing…</span>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export .zip
            </>
          )}
        </button>
      </div>
    </header>
  )
}
