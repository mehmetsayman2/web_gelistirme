import { NavLink, Outlet } from 'react-router'
import Icon from './Icon.jsx'
import { useApp } from '../context/AppContext.js'
import { getDueCards } from '../lib/leitner.js'

const NAV = [
  { to: '/', label: 'Ana Sayfa', icon: 'home', end: true },
  { to: '/tekrar', label: 'Tekrar', icon: 'review' },
  { to: '/kartlar', label: 'Kartlar', icon: 'cards' },
  { to: '/desteler', label: 'Desteler', icon: 'box' },
  { to: '/ayarlar', label: 'Ayarlar', icon: 'settings' },
]

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative flex size-8 items-center justify-center">
        <span className="absolute inset-0 translate-x-1 -translate-y-1 rounded-lg bg-amber-200 dark:bg-amber-300/40" />
        <span className="relative flex size-8 items-center justify-center rounded-lg bg-amber-400 font-display text-lg font-bold text-stone-950">
          K
        </span>
      </span>
      <span className="font-display text-lg font-semibold tracking-tight">Kelime Kutusu</span>
    </span>
  )
}

export default function Layout() {
  const { state } = useApp()
  const dueCount = getDueCards(state.cards).length

  const badge = (to) =>
    to === '/tekrar' && dueCount > 0 ? (
      <span className="min-w-5 rounded-full bg-amber-400 px-1.5 text-center text-[11px] font-bold leading-5 text-stone-950">
        {dueCount > 99 ? '99+' : dueCount}
      </span>
    ) : null

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        İçeriğe geç
      </a>

      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-100/85 backdrop-blur dark:border-stone-800/80 dark:bg-stone-950/85">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <NavLink to="/" aria-label="Kelime Kutusu ana sayfa">
            <Logo />
          </NavLink>

          <nav aria-label="Ana menü" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-white text-stone-950 shadow-sm dark:bg-stone-800 dark:text-white'
                          : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                    {badge(item.to)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="mx-auto hidden max-w-5xl px-6 pb-8 text-xs text-stone-400 md:block dark:text-stone-500">
        Verileriniz yalnızca bu tarayıcıda (LocalStorage) saklanır.
      </footer>

      {/* Mobil alt menü */}
      <nav
        aria-label="Mobil menü"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-stone-800 dark:bg-stone-950/95"
      >
        <ul className="grid grid-cols-5">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                    isActive ? 'text-amber-600 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'
                  }`
                }
              >
                <Icon name={item.icon} />
                {item.label}
                {item.to === '/tekrar' && dueCount > 0 && (
                  <span className="absolute right-1/2 top-1.5 size-2 translate-x-4 rounded-full bg-amber-500" />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
