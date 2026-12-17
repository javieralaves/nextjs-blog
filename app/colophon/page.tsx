import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Colophon',
  description: 'How this site is made.',
}

export default function Colophon() {
  return (
    <div className="narrow">
      <h1 className="page-title">How this is made</h1>
      <div className="prose">
        <p>
          The home page is everything I&apos;ve contributed to, as paper. Each stack is as thick as the evidence in it,
          and you can stack the same sheets by project, theme or type. Solid paper is something you can check in
          public. Translucent paper is my own account. Glass is a question that&apos;s still open.
        </p>
        <p>
          Every stack is one Markdown file, so people read the paper and agents read the same words as text. The list is
          in <a href="/llms.txt">llms.txt</a>.
        </p>
        <h2>Type and icons</h2>
        <p>
          Set in Inter, with JetBrains Mono for code. Icons are from{' '}
          <a href="https://hugeicons.com">Hugeicons</a>&apos; free set (MIT). The small things on the cards are drawn in
          code.
        </p>
        <h2>Stack</h2>
        <p>
          Next.js and React, with essays written in Markdown. Hosted on Vercel. Built together with Claude, my AI
          pair, in a session that started with “it&apos;s been a gazillion years since I updated this.”
        </p>
        <h2>Previously</h2>
        <p>
          The <a href="/2021">2021 version</a> of this site is kept as it was, Berlin and all.
        </p>
      </div>
    </div>
  )
}
