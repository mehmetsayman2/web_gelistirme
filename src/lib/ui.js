// Tailwind sınıflarının derlemede bulunabilmesi için tam sınıf adlarını burada tutuyoruz.

export const DECK_COLORS = {
  amber: { label: 'Kehribar', dot: 'bg-amber-500', strip: 'bg-amber-400', badge: 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200' },
  rose: { label: 'Gül', dot: 'bg-rose-500', strip: 'bg-rose-400', badge: 'bg-rose-100 text-rose-900 dark:bg-rose-400/15 dark:text-rose-200' },
  sky: { label: 'Gök', dot: 'bg-sky-500', strip: 'bg-sky-400', badge: 'bg-sky-100 text-sky-900 dark:bg-sky-400/15 dark:text-sky-200' },
  emerald: { label: 'Zümrüt', dot: 'bg-emerald-500', strip: 'bg-emerald-400', badge: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200' },
  violet: { label: 'Mor', dot: 'bg-violet-500', strip: 'bg-violet-400', badge: 'bg-violet-100 text-violet-900 dark:bg-violet-400/15 dark:text-violet-200' },
  stone: { label: 'Taş', dot: 'bg-stone-500', strip: 'bg-stone-400', badge: 'bg-stone-200 text-stone-800 dark:bg-stone-400/15 dark:text-stone-200' },
}

// Kutu 1 (zor) kırmızımsı, kutu 5 (öğrenildi) yeşil
export const BOX_STYLES = {
  1: { bar: 'bg-rose-400', pill: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200' },
  2: { bar: 'bg-orange-400', pill: 'bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200' },
  3: { bar: 'bg-amber-400', pill: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200' },
  4: { bar: 'bg-lime-400', pill: 'bg-lime-100 text-lime-800 dark:bg-lime-400/15 dark:text-lime-200' },
  5: { bar: 'bg-emerald-400', pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200' },
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500'

// Butonlar üç parçadan oluşur: ortak taban + boyut + renk.
// Aynı özelliği (ör. text-sm ve text-base) iki kez veren sınıflar bir arada kullanılırsa
// Tailwind'de hangisinin kazanacağı belirsizdir; bu yüzden parçaları ayrı tutuyoruz.
// active:scale → butona basınca hafifçe içe göçme efekti
const btnBase = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-150 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 motion-reduce:active:scale-100 ${focus}`

const BTN_SIZES = {
  sm: 'px-3 py-2.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
}

const BTN_COLORS = {
  primary: 'bg-amber-400 text-stone-950 shadow-sm shadow-amber-900/10 hover:-translate-y-px hover:bg-amber-300 hover:shadow-md active:translate-y-0 active:bg-amber-500',
  secondary:
    'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800',
  danger: 'bg-rose-600 text-white hover:bg-rose-500',
}

/** Örnek: btn('primary', 'lg') */
export function btn(color = 'primary', size = 'md') {
  return `${btnBase} ${BTN_SIZES[size]} ${BTN_COLORS[color]}`
}

export const cls = {
  panel: 'rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900',
  btnBase,
  btnLg: BTN_SIZES.lg,
  btnPrimary: btn('primary'),
  btnSecondary: btn('secondary'),
  btnDanger: btn('danger'),
  btnIcon: `inline-flex size-9 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100 ${focus}`,
  input: 'w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100',
  label: 'mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300',
  h1: 'font-display text-3xl font-semibold tracking-tight sm:text-4xl',
  muted: 'text-stone-500 dark:text-stone-400',
}
