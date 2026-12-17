import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="narrow">
      <h1 className="page-title">Nothing stacked here.</h1>
      <p className="lede">
        This page was never made, or it got tidied away. <Link href="/">Back to the stacks</Link>
      </p>
    </div>
  )
}
