import { Link } from 'react-router'
import { cls } from '../lib/ui.js'

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-display text-7xl font-semibold text-amber-500">404</p>
      <h1 className="mt-4 font-display text-2xl font-semibold">Bu sayfa kutuda yok</h1>
      <p className={`mt-2 ${cls.muted}`}>Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.</p>
      <Link to="/" className={`${cls.btnPrimary} mt-6`}>
        Ana sayfaya dön
      </Link>
    </div>
  )
}
