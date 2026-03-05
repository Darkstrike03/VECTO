import type { ElementType, GeneratedCode } from './types'

// ─── Raw shape object from Fabric.js toJSON() ─────────────────────────────────
interface RawObject {
  type: string
  left: number
  top: number
  width: number
  height: number
  scaleX?: number
  scaleY?: number
  rx?: number
  ry?: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  opacity?: number
  angle?: number
  // Text fields
  text?: string
  fontSize?: number
  fontWeight?: string | number
  fontStyle?: string
  textAlign?: string
  // x1/y1/x2/y2 for Line
  x1?: number; y1?: number; x2?: number; y2?: number
  data?: {
    id: string
    name: string
    elementType: ElementType
    content?: string
    href?: string
    alt?: string
  }
}

function safe(str: string): string {
  return (str || 'el')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    || 'el'
}

function w(obj: RawObject): number { return Math.round((obj.width  || 1) * (obj.scaleX || 1)) }
function h(obj: RawObject): number { return Math.round((obj.height || 1) * (obj.scaleY || 1)) }

function isTextType(type: string): boolean {
  return type === 'textbox' || type === 'i-text' || type === 'text'
}

function buildElementHTML(obj: RawObject, className: string): string {
  const elType = obj.data?.elementType || 'div'
  const id     = obj.data?.id || className
  const content = obj.data?.content || obj.text || ''

  if (isTextType(obj.type)) {
    const tag =
      elType === 'h1' ? 'h1' :
      elType === 'h2' ? 'h2' :
      elType === 'h3' ? 'h3' :
      elType === 'h4' ? 'h4' :
      elType === 'span' ? 'span' :
      'p'
    return `  <${tag} class="${className}" id="${id}">${content}</${tag}>`
  }
  if (elType === 'img') {
    const alt = obj.data?.alt || 'Image'
    return `  <img class="${className}" id="${id}" src="./assets/placeholder.jpg" alt="${alt}" />`
  }
  if (elType === 'button') {
    return `  <button class="${className}" id="${id}">${content || 'Click Me'}</button>`
  }
  if (elType === 'input') {
    return `  <input class="${className}" id="${id}" type="text" placeholder="${content || 'Type here...'}" />`
  }
  if (elType === 'a') {
    return `  <a class="${className}" id="${id}" href="${obj.data?.href || '#'}">${content || 'Link'}</a>`
  }
  const blockTags = ['section','header','footer','nav','main','article','aside','div','form','ul']
  const tag = blockTags.includes(elType) ? elType : 'div'
  return `  <${tag} class="${className}" id="${id}">${content}</${tag}>`
}

function buildCSS(obj: RawObject, className: string): string {
  const elType  = obj.data?.elementType || 'div'
  const isText  = isTextType(obj.type)
  const isLine  = obj.type === 'line'
  const fill    = obj.fill    || '#ffffff'
  const stroke  = obj.stroke  || 'transparent'
  const sw      = obj.strokeWidth || 0
  const rx      = obj.rx || 0
  const ry      = obj.ry || 0
  const opacity = obj.opacity !== undefined ? obj.opacity : 1
  const angle   = obj.angle   || 0

  const left = Math.round(obj.left || 0)
  const top  = Math.round(obj.top  || 0)
  const ow   = w(obj)
  const oh   = h(obj)

  let rules: string[] = [
    `  position: absolute;`,
    `  left: ${left}px;`,
    `  top: ${top}px;`,
    `  width: ${ow}px;`,
    `  height: ${oh}px;`,
  ]

  if (!isText) rules.push(`  background-color: ${fill};`)
  if (sw > 0 && stroke !== 'transparent') rules.push(`  border: ${sw}px solid ${stroke};`)
  if (rx > 0) {
    const radiusVal = (rx >= ow / 2 && ry >= oh / 2) ? '50%' : `${rx}px`
    rules.push(`  border-radius: ${radiusVal};`)
  }
  if (opacity < 1) rules.push(`  opacity: ${opacity};`)
  if (angle !== 0) rules.push(`  transform: rotate(${angle}deg);`)

  if (isText) {
    rules.push(
      `  background-color: transparent;`,
      `  color: ${fill};`,
      `  font-size: ${obj.fontSize || 16}px;`,
      `  font-weight: ${obj.fontWeight || 400};`,
      `  font-style: ${obj.fontStyle || 'normal'};`,
      `  text-align: ${obj.textAlign || 'left'};`,
      `  display: flex;`,
      `  align-items: center;`,
      `  line-height: 1.4;`,
    )
  }

  if (elType === 'button') {
    rules.push(
      `  cursor: pointer;`,
      `  display: inline-flex;`,
      `  align-items: center;`,
      `  justify-content: center;`,
      `  font-weight: 700;`,
      `  user-select: none;`,
    )
  }

  if (elType === 'img') rules.push(`  object-fit: cover;`)

  if (isLine) {
    rules = [
      `  position: absolute;`,
      `  left: ${Math.round(Math.min(obj.x1 ?? 0, obj.x2 ?? 0))}px;`,
      `  top: ${Math.round(Math.min(obj.y1 ?? 0, obj.y2 ?? 0))}px;`,
      `  width: ${Math.round(Math.abs((obj.x2 ?? 0) - (obj.x1 ?? 0)))}px;`,
      `  height: ${sw || 2}px;`,
      `  background-color: ${stroke || '#000000'};`,
    ]
    if (angle !== 0) rules.push(`  transform: rotate(${angle}deg);`)
  }

  return `.${className} {\n${rules.join('\n')}\n}`
}

// ─── Main entry-point ─────────────────────────────────────────────────────────
export function generateCode(canvasJSON: any): GeneratedCode {
  if (!canvasJSON?.objects) {
    return { html: '<!-- No shapes on canvas -->', css: '/* No styles */', js: '' }
  }

  const objects: RawObject[] = canvasJSON.objects
  const cw = canvasJSON.width  || 1280
  const ch = canvasJSON.height || 800

  // Generate unique class names from shape names, de-duplicating with counter
  const usedNames = new Map<string, number>()
  const classNames = objects.map((obj) => {
    const base = safe(obj.data?.name || obj.type)
    const count = usedNames.get(base) || 0
    usedNames.set(base, count + 1)
    return count === 0 ? base : `${base}-${count + 1}`
  })

  const htmlParts = objects.map((obj, i) => buildElementHTML(obj, classNames[i]))
  const cssParts  = objects.map((obj, i) => buildCSS(obj, classNames[i]))

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My Website</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
<div class="vecto-root">
${htmlParts.join('\n')}
</div>
  <script src="script.js"><\/script>
</body>
</html>`

  const css = `/* ═══════════════════════════════════════════════════
   Generated by VECTO — https://vecto.app
   Shape-to-Code engine v1.0
═══════════════════════════════════════════════════ */

*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: Arial, Helvetica, sans-serif;
  min-height: 100vh;
}

.vecto-root {
  position: relative;
  width: ${cw}px;
  height: ${ch}px;
  overflow: hidden;
}

${cssParts.join('\n\n')}`

  const js = `// ═══════════════════════════════════════════════════
// Generated by VECTO — https://vecto.app
// Add your custom JavaScript below
// ═══════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  console.log('Built with VECTO \u2014 vecto.app');
});`

  return { html, css, js }
}
