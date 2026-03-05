// EditorLayout is a 'use client' component that internally uses next/dynamic
// with ssr:false for Canvas — that is the correct pattern for client components.
import EditorLayout from '@/components/editor/EditorLayout'

interface PageProps {
  params: Promise<{ projectId: string }>
}

export default async function EditorPage({ params }: PageProps) {
  const { projectId } = await params
  return <EditorLayout projectId={projectId} />
}
