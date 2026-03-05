import type { Metadata } from 'next'
import { Space_Grotesk } from 'next/font/google'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'VECTO — Draw. Build. Ship.',
  description:
    'Build websites using vector shapes. Watch HTML/CSS generate in real-time. Export clean code. No backend. No lock-in.',
  openGraph: { title: 'VECTO', description: 'The vector-first website builder.' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} min-h-screen bg-[#FFFEF2] text-[#111111]`}>{children}</body>
    </html>
  )
}
