import type { Metadata } from 'next'
import { getStacks } from '@/lib/stacks'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getStacks().map((s) => ({ id: s.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const stack = getStacks().find((s) => s.id === id)
  if (!stack) return {}
  return {
    title: stack.name,
    description: [stack.years, stack.role, stack.partOf].filter(Boolean).join(' · '),
    alternates: { types: { 'text/markdown': `/stacks/${id}.md` } },
  }
}

export default function StackPage() {
  return null
}
