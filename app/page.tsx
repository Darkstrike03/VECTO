import Link from 'next/link'

// ─── Static demo shapes for the hero canvas mockup ───────────────────────────
const DEMO_SHAPES = [
  { t: 'rect',  x: 24,  y: 24,  w: 340, h: 60,  bg: '#FFE033', br: 0   },
  { t: 'rect',  x: 24,  y: 100, w: 160, h: 160, bg: '#FF6B9D', br: 0   },
  { t: 'rect',  x: 200, y: 100, w: 164, h: 160, bg: '#6BBCFF', br: 4   },
  { t: 'rect',  x: 24,  y: 276, w: 340, h: 44,  bg: '#6BFF9A', br: 0   },
  { t: 'ell',   x: 380, y: 24,  w: 120, h: 120, bg: '#B86BFF'          },
  { t: 'rect',  x: 380, y: 160, w: 120, h: 60,  bg: '#FF9F33', br: 4   },
  { t: 'rect',  x: 380, y: 236, w: 120, h: 84,  bg: '#FFE033', br: 0   },
]

function DemoCanvas() {
  return (
    <div
      className="relative bg-white border-[3px] border-black shrink-0"
      style={{ width: 540, height: 360, boxShadow: '8px 8px 0 0 #000' }}
    >
      <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, #ddd 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
      {DEMO_SHAPES.map((s, i) => (
        <div
          key={i}
          className="absolute border-[2px] border-black"
          style={{
            left: s.x, top: s.y, width: s.w, height: s.h,
            background: s.bg,
            borderRadius: s.t === 'ell' ? '50%' : (s.br ?? 0),
          }}
        />
      ))}
      <div className="absolute border-[2px] border-[#6BBCFF] pointer-events-none" style={{ left: 198, top: 98, width: 168, height: 164 }}>
        {[[-4,-4],[-4,80],[-4,162],[80,-4],[160,-4],[160,80],[80,162],[160,162]].map(([cx,cy],i)=>
          <div key={i} className="absolute w-2.5 h-2.5 bg-white border-[2px] border-[#6BBCFF]" style={{ left: cx, top: cy }} />
        )}
      </div>
      <div className="absolute top-2 right-2 flex flex-col gap-1">
        {['▭','○','△','T','╱'].map((ic) => (
          <div key={ic} className="w-7 h-7 border-[2px] border-black bg-white flex items-center justify-center text-[11px] font-black shadow-[2px_2px_0_0_#000]">{ic}</div>
        ))}
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, desc, color }: { icon: string; title: string; desc: string; color: string }) {
  return (
    <div className="neo-card neo-lift p-6" style={{ background: color }}>
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-black text-lg mb-2">{title}</h3>
      <p className="text-sm font-medium leading-relaxed text-black/70">{desc}</p>
    </div>
  )
}

function StepCard({ n, title, desc, color }: { n: string; title: string; desc: string; color: string }) {
  return (
    <div className="neo-card p-6 flex gap-4">
      <div className="text-5xl font-black shrink-0 border-r-[3px] border-black pr-4 w-16 flex items-start justify-center" style={{ color }}>{n}</div>
      <div>
        <h3 className="font-black text-base mb-1">{title}</h3>
        <p className="text-sm font-medium text-black/60 leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FFFEF2]">

      {/* NAV */}
      <nav className="sticky top-0 z-50 h-16 border-b-[3px] border-black bg-[#FFFEF2] flex items-center px-8 gap-6">
        <span className="font-black text-2xl tracking-tight border-[3px] border-black bg-black text-[#FFE033] px-3 py-1 shadow-[4px_4px_0_0_#FFE033]">VECTO</span>
        <div className="flex items-center gap-6 flex-1 text-sm font-bold">
          <a href="#how"      className="hover:underline underline-offset-4">How it works</a>
          <a href="#features" className="hover:underline underline-offset-4">Features</a>
          <a href="#shapes"   className="hover:underline underline-offset-4">Shape map</a>
        </div>
        <Link href="/dashboard" className="neo-btn bg-[#FFE033] text-black px-5 py-2 text-sm">Open Dashboard →</Link>
      </nav>

      {/* HERO */}
      <section className="border-b-[3px] border-black bg-[#FFE033] px-8 py-20">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 min-w-0">
            <div className="neo-tag bg-[#FF6B9D] text-white mb-6">🚀 Vector-first website builder</div>
            <h1 className="text-6xl lg:text-7xl font-black leading-none tracking-tight mb-6 text-black">
              Draw it.<br />Build it.<br />
              <span className="underline decoration-[#FF6B9D] decoration-[6px]">Ship it.</span>
            </h1>
            <p className="text-xl font-semibold text-black/70 mb-10 max-w-lg leading-relaxed">
              Sketch your website using vector shapes. HTML, CSS &amp; JS generate automatically.
              Download a clean folder. Add your own backend.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/dashboard" className="neo-btn bg-black text-[#FFE033] px-8 py-4 text-lg">Start Building Free →</Link>
              <a href="#how" className="neo-btn bg-white text-black px-8 py-4 text-lg">How it works ↓</a>
            </div>
            <div className="flex gap-8 mt-12 border-t-[3px] border-black pt-6">
              {[['100%','Free forever'],['0','Backend required'],['3','Export formats']].map(([val,label])=>(
                <div key={label}><p className="text-3xl font-black">{val}</p><p className="text-xs font-bold text-black/60 uppercase tracking-wider">{label}</p></div>
              ))}
            </div>
          </div>
          <div className="shrink-0">
            <DemoCanvas />
            <p className="text-xs font-bold text-black/50 text-center mt-3 uppercase tracking-widest">Canvas preview</p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="px-8 py-20 border-b-[3px] border-black">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-black mb-2">How it works</h2>
          <p className="text-base font-semibold text-black/50 mb-10">Three steps. No sign-up. No credit card.</p>
          <div className="flex flex-col gap-4">
            <StepCard n="01" color="#FF6B9D" title="Draw your layout"
              desc="Use the vector canvas to place shapes. Rectangles, ellipses, text boxes, buttons, image placeholders — each shape becomes an HTML element." />
            <StepCard n="02" color="#6BBCFF" title="Configure & preview"
              desc='Tag each shape as a semantic element (nav, header, section, button…). The code panel at the bottom updates live with clean HTML + CSS.' />
            <StepCard n="03" color="#6BFF9A" title="Export & ship"
              desc="Click Export → get a .zip with index.html, styles.css, script.js, and a README. Open in a browser, add your backend, go live." />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="px-8 py-20 border-b-[3px] border-black bg-white">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-black mb-2">Everything you need</h2>
          <p className="text-base font-semibold text-black/50 mb-10">Focused. Fast. Free.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard icon="🎨" color="#FFE033" title="Vector Canvas"        desc="Rectangles, ellipses, triangles, lines, text, buttons, image placeholders — drawn with drag-and-drop." />
            <FeatureCard icon="⚡" color="#FF6B9D" title="Live Code Preview"    desc="HTML, CSS, and JS update as you draw. Syntax-highlighted, one-click copy." />
            <FeatureCard icon="🧠" color="#6BBCFF" title="Semantic HTML"        desc="Tag each shape as any HTML element: div, nav, header, h1, button, input, img…" />
            <FeatureCard icon="📦" color="#6BFF9A" title="Export to .zip"       desc="Complete project: index.html, styles.css, script.js, assets folder, and a setup README." />
            <FeatureCard icon="🔓" color="#B86BFF" title="Zero lock-in"         desc="Plain HTML/CSS/JS output. No framework deps. No VECTO-only format. Own your code." />
            <FeatureCard icon="💾" color="#FF9F33" title="Auto-save"            desc="Canvas is saved to localStorage as you draw. Reopen your browser — it's all still there." />
          </div>
        </div>
      </section>

      {/* SHAPE MAP */}
      <section id="shapes" className="px-8 py-20 border-b-[3px] border-black">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-black mb-2">Shape → HTML map</h2>
          <p className="text-base font-semibold text-black/50 mb-10">Every vector shape is a real element waiting to happen.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { s:'▭', sl:'Rectangle', c:'<div> / <section>',  col:'#FFE033' },
              { s:'○', sl:'Ellipse',   c:'<div class="circle">',col:'#FF6B9D' },
              { s:'T', sl:'Text box',  c:'<h1>,<p>,<span>',    col:'#6BBCFF' },
              { s:'⬡', sl:'Button',   c:'<button>',            col:'#6BFF9A' },
              { s:'▤', sl:'Container',c:'<nav>,<header>…',    col:'#B86BFF' },
              { s:'🖼', sl:'Image',    c:'<img>',               col:'#FF9F33' },
              { s:'╱', sl:'Line',     c:'<hr> / border',       col:'#FFE033' },
              { s:'△', sl:'Triangle', c:'<div> (CSS clip)',    col:'#FF6B9D' },
            ].map((item) => (
              <div key={item.sl} className="neo-card p-4" style={{ background: item.col }}>
                <div className="text-3xl font-black mb-2">{item.s}</div>
                <p className="text-xs font-bold uppercase tracking-wider mb-1">{item.sl}</p>
                <p className="text-xs font-black">→ <code className="border-[2px] border-black bg-white px-1 py-0.5 text-[11px]">{item.c}</code></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-24 bg-black text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl font-black mb-4 text-[#FFE033]">Ready to draw?</h2>
          <p className="text-lg font-semibold text-white/60 mb-10">Free, no account needed. Works in your browser right now.</p>
          <Link
            href="/dashboard"
            className="neo-btn bg-[#FFE033] text-black px-12 py-5 text-xl"
            style={{ boxShadow: '6px 6px 0 0 #FFE033', border: '3px solid #FFE033' }}
          >
            Open VECTO →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t-[3px] border-black px-8 py-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-black text-xl border-[3px] border-black bg-black text-[#FFE033] px-2 py-0.5">VECTO</span>
          <span className="text-sm font-bold text-black/50">Draw. Build. Ship.</span>
        </div>
        <p className="text-xs font-bold text-black/40">No subscriptions. No backend. No lock-in. Just code.</p>
      </footer>
    </div>
  )
}

