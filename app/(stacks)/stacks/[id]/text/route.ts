import { getStacks, getStackText } from '@/lib/stacks'

// Served at /stacks/<id>.md through a rewrite in next.config.ts.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return getStacks().map((s) => ({ id: s.id }))
}

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const text = getStackText((await params).id)
  if (!text) return new Response('Not found', { status: 404 })
  return new Response(text, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
