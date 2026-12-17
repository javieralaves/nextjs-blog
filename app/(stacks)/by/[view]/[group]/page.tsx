import type { Metadata } from 'next'
import { getStacks } from '@/lib/stacks'
import { pilesBy, type ViewId } from '@/lib/views'

type Props = { params: Promise<{ view: string; group: string }> }

export const dynamicParams = false

const piles = () => (['theme', 'type'] satisfies ViewId[]).flatMap((view) => pilesBy(view, getStacks()))

export function generateStaticParams() {
  return piles().map((p) => {
    const [view, group] = p.id.split('/')
    return { view, group }
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { view, group } = await params
  return { title: piles().find((p) => p.id === `${view}/${group}`)?.name }
}

export default function GroupPage() {
  return null
}
