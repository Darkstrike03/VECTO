import JSZip from 'jszip'

export async function exportProject(
  projectName: string,
  html: string,
  css: string,
  js: string,
): Promise<void> {
  const slug = projectName.replace(/[^a-z0-9-_]/gi, '-').toLowerCase() || 'my-website'

  const zip    = new JSZip()
  const folder = zip.folder(slug)!

  folder.file('index.html', html)
  folder.file('styles.css', css)
  folder.file('script.js', js)
  folder.folder('assets')!.file('.gitkeep', '')
  folder.file(
    'README.md',
    `# ${projectName}

Built with [VECTO](https://vecto.app) — the vector-first website builder.

## Quick Start

1. Open \`index.html\` in your browser to preview.
2. Edit \`styles.css\` to tweak styles.
3. Add your backend (Node.js, Python, PHP, etc.).

## Files

| File          | Purpose                        |
|---------------|--------------------------------|
| index.html    | Main HTML structure            |
| styles.css    | All generated styles           |
| script.js     | JavaScript (add your logic)    |
| assets/       | Drop your images/fonts here    |

Happy building! 🚀
`,
  )

  const blob = await zip.generateAsync({ type: 'blob' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `${slug}.zip`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
