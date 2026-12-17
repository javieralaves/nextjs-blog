import Stacks from '@/components/stacks/Stacks'
import { getStacks } from '@/lib/stacks'

// The canvas and the open stack live in the layout, so picking a stack up is one
// continuous movement rather than a page change. The pages below only add metadata.
export default function StacksLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Stacks stacks={getStacks()} />
      {children}
    </>
  )
}
