import Link from 'next/link'
import { Home, LifeBuoy } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16 text-center">
      <div className="max-w-lg">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand">Nazeer Business</p>
        <h1 className="mt-4 text-5xl font-black text-text-primary">404</h1>
        <h2 className="mt-3 text-2xl font-bold text-text-primary">This page isn’t available</h2>
        <p className="mt-3 text-sm leading-6 text-text-secondary">The link may be incorrect, or the page may have moved. You can return to the home page or visit support.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white"><Home size={16} />Home</Link>
          <Link href="/help-center" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-bold text-text-primary"><LifeBuoy size={16} />Help center</Link>
        </div>
      </div>
    </main>
  )
}
