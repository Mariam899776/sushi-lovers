import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center pt-[110px] text-center">
      <p className="font-display text-[7rem] leading-none text-ink/10">404</p>
      <h1 className="mt-2 font-display text-3xl">This page slipped off the counter</h1>
      <p className="mt-2 max-w-sm text-sm text-ink/50">The link may be old, or the dish is no longer on the menu.</p>
      <div className="mt-7 flex gap-3">
        <Link to="/" className="btn-dark">Back home</Link>
        <Link to="/menu" className="btn-outline">See the menu</Link>
      </div>
    </div>
  )
}
