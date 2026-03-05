// ─── Tool types ───────────────────────────────────────────────────────────────
export type ToolType =
  | 'select'
  | 'rect'
  | 'circle'
  | 'text'
  | 'line'
  | 'triangle'
  | 'image'
  | 'button'

// ─── HTML semantic element types ──────────────────────────────────────────────
export type ElementType =
  | 'div'
  | 'section'
  | 'header'
  | 'footer'
  | 'nav'
  | 'main'
  | 'article'
  | 'aside'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'p'
  | 'span'
  | 'a'
  | 'button'
  | 'input'
  | 'form'
  | 'img'
  | 'ul'
  | 'li'

// ─── Custom metadata stored on each Fabric.js object ─────────────────────────
export interface ShapeData {
  id: string
  name: string
  elementType: ElementType
  content?: string
  href?: string
  alt?: string
}

// ─── Reflected layer metadata for the Layers panel ───────────────────────────
export interface LayerMeta {
  id: string
  name: string
  elementType: ElementType
  visible: boolean
  locked: boolean
  fabricType: string // 'rect' | 'circle' | 'textbox' | 'line' | 'triangle' | ...
}

// ─── Project stored in localStorage ──────────────────────────────────────────
export interface Project {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  canvasJSON?: string   // Fabric.js toJSON() result (stringified)
  thumbnail?: string    // base64 data-URL snapshot
  color?: string        // accent color for dashboard card
}

// ─── Generated code bundle ────────────────────────────────────────────────────
export interface GeneratedCode {
  html: string
  css: string
  js: string
}
