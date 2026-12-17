import { getStacks } from '@/lib/stacks'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

const headings = { now: 'Now', next: 'Next', before: 'Before' } as const

export function GET() {
  const stacks = getStacks()
  const sections = (['now', 'next', 'before'] as const).map((when) => {
    const lines = stacks
      .filter((s) => s.when === when)
      .map((s) => {
        const count = `${s.sheets.length} ${s.sheets.length === 1 ? 'sheet' : 'sheets'}`
        const about = [s.years, s.role, s.partOf, count].filter(Boolean).join('. ')
        return `- [${s.name}](${site.url}/stacks/${s.id}.md): ${about}`
      })
    return `## ${headings[when]}\n\n${lines.join('\n')}`
  })
  const text = `# ${site.name}

> ${site.description}

Each file below is a stack: one thing I contributed to. Each heading inside it is a sheet: one piece of evidence. "source: public" means the link is the evidence. "source: first-hand" means it is my own account. "led_to" names the stacks that grew out of it.

${sections.join('\n\n')}
`
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
