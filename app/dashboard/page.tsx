'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Project } from '@/lib/types'

const CARD_COLORS = ['#FFE033', '#FF6B9D', '#6BBCFF', '#6BFF9A', '#B86BFF', '#FF9F33']

function uid() {
  return `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── New Project Modal ────────────────────────────────────────────────────────
function NewProjectModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim() || 'Untitled Project'
    onCreate(trimmed)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="neo-card bg-white w-full max-w-md p-8" style={{ boxShadow: '8px 8px 0 0 #000' }}>
        <h2 className="text-2xl font-black mb-6">New Project</h2>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-black uppercase tracking-widest block mb-2">Project Name</label>
            <input
              autoFocus
              className="neo-input text-base"
              placeholder="My Awesome Website"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
            />
          </div>
          <div className="flex gap-3 mt-2">
            <button type="submit" className="neo-btn bg-[#FFE033] text-black px-6 py-2 flex-1">
              Create Project →
            </button>
            <button type="button" onClick={onClose} className="neo-btn bg-white text-black px-4 py-2">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Project Card ─────────────────────────────────────────────────────────────
function ProjectCard({ project, onDelete }: { project: Project; onDelete: (id: string) => void }) {
  const router = useRouter()
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="neo-card neo-lift flex flex-col overflow-hidden">
      {/* Thumbnail */}
      <button
        onClick={() => router.push(`/editor/${project.id}`)}
        className="block w-full h-36 cursor-pointer border-b-[3px] border-black transition-opacity hover:opacity-90"
        style={{ background: project.color || '#FFE033' }}
        aria-label={`Open project: ${project.name}`}
      >
        <div className="h-full w-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2">
              {[1,2,3].map((i) => (
                <div key={i} className="border-[2px] border-black bg-white/30" style={{ width: 28 + i * 8, height: 20 - i * 2 }} />
              ))}
            </div>
            <div className="w-full border-[2px] border-black bg-white/20 h-4" style={{ width: 100 }} />
            <div className="flex gap-2">
              <div className="border-[2px] border-black bg-white/30 w-20 h-10" />
              <div className="border-[2px] border-black bg-white/30 w-12 h-10 rounded-full" />
            </div>
          </div>
        </div>
      </button>

      {/* Meta */}
      <div className="p-4 flex-1 flex flex-col gap-1 bg-white">
        <h3 className="font-black text-base truncate">{project.name}</h3>
        <p className="text-xs font-semibold text-black/50">Updated {formatDate(project.updatedAt)}</p>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex gap-2">
        <Link
          href={`/editor/${project.id}`}
          className="neo-btn bg-[#FFE033] text-black text-xs px-4 py-2 flex-1 justify-center"
        >
          Open →
        </Link>
        {confirmDelete ? (
          <div className="flex gap-1">
            <button onClick={() => onDelete(project.id)} className="neo-btn bg-[#FF6B9D] text-white text-xs px-2 py-1">Yes, delete</button>
            <button onClick={() => setConfirmDelete(false)} className="neo-btn bg-white text-black text-xs px-2 py-1">Cancel</button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            title="Delete project"
            className="neo-btn bg-white text-black text-xs w-9 h-9"
          >
            🗑
          </button>
        )}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter()
  const [projects, setProjects]     = useState<Project[]>([])
  const [showModal, setShowModal]   = useState(false)
  const [search, setSearch]         = useState('')
  const [loaded, setLoaded]         = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('vecto-projects')
      if (raw) setProjects(JSON.parse(raw))
    } catch { /* ignore */ }
    setLoaded(true)
  }, [])

  // Persist on change
  useEffect(() => {
    if (!loaded) return
    localStorage.setItem('vecto-projects', JSON.stringify(projects))
  }, [projects, loaded])

  const createProject = useCallback((name: string) => {
    const colorIndex = projects.length % CARD_COLORS.length
    const newProject: Project = {
      id:        uid(),
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      color:     CARD_COLORS[colorIndex],
    }
    setProjects((prev) => [newProject, ...prev])
    router.push(`/editor/${newProject.id}`)
  }, [projects.length, router])

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    // Also remove canvas data
    localStorage.removeItem(`vecto-canvas-${id}`)
  }, [])

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="min-h-screen bg-[#FFFEF2]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b-[3px] border-black bg-[#FFE033] px-8 h-16 flex items-center gap-4">
        <Link href="/" className="font-black text-xl border-[3px] border-black bg-black text-[#FFE033] px-2 py-0.5 shadow-[3px_3px_0_0_#000]">
          VECTO
        </Link>
        <span className="font-black text-xl text-black/60">/</span>
        <h1 className="font-black text-xl">My Projects</h1>

        <div className="flex-1" />

        <button
          onClick={() => setShowModal(true)}
          className="neo-btn bg-black text-[#FFE033] px-5 py-2 text-sm"
        >
          + New Project
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-10">
        {/* Search + count */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-8">
          <div className="relative flex-1 max-w-xs">
            <input
              className="neo-input text-sm pl-8"
              placeholder="Search projects…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <p className="text-sm font-bold text-black/50">
            {filtered.length} project{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>

        {!loaded ? (
          <div className="text-center py-24 text-sm font-bold text-black/40">Loading…</div>
        ) : filtered.length === 0 && projects.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 gap-6 text-center">
            <div
              className="w-28 h-28 border-[3px] border-black bg-[#FFE033] flex items-center justify-center"
              style={{ boxShadow: '6px 6px 0 0 #000' }}
            >
              <span className="text-5xl">✏️</span>
            </div>
            <div>
              <h2 className="text-2xl font-black mb-2">No projects yet</h2>
              <p className="text-sm font-semibold text-black/50 max-w-xs">
                Create your first project and start drawing your website with vector shapes.
              </p>
            </div>
            <button onClick={() => setShowModal(true)} className="neo-btn bg-[#FFE033] text-black px-8 py-3 text-base">
              Create First Project →
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-sm font-bold text-black/40">
            No projects match &quot;{search}&quot;.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* New project card */}
            <button
              onClick={() => setShowModal(true)}
              className="neo-card flex flex-col items-center justify-center h-64 gap-3 bg-white hover:bg-[#fff9d6] transition-colors cursor-pointer"
              style={{ boxShadow: '5px 5px 0 0 #000' }}
            >
              <div className="w-14 h-14 border-[3px] border-black bg-[#FFE033] flex items-center justify-center shadow-[3px_3px_0_0_#000] text-3xl font-black">+</div>
              <span className="text-sm font-black uppercase tracking-wider">New Project</span>
            </button>

            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} onDelete={deleteProject} />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <NewProjectModal onClose={() => setShowModal(false)} onCreate={createProject} />
      )}
    </div>
  )
}
