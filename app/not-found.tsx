import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="narrow">
      <p className="eyebrow">404</p>
      <h1 className="page-title">Nothing on the bench here.</h1>
      <p className="lede">
        This page was never made, or it got tidied away. <Link href="/">Back to the workshop →</Link>
      </p>
    </div>
  )
}
