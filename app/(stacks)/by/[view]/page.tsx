import type { Metadata } from 'next'
import { views } from '@/lib/views'

type Props = { params: Promise<{ view: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return views.filter((v) => v.id !== 'project').map((v) => ({ view: v.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view } = await params
  return { title: `By ${view}` }
}

export default function ViewPage() {
  return null
}
