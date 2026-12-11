// Tarihleri saat diliminden bağımsız tutmak için "YYYY-MM-DD" biçiminde,
// kullanıcının yerel takvimine göre saklıyoruz.

export function toDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, days) {
  const date = fromDateKey(key)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function todayKey() {
  return toDateKey(new Date())
}

/** İki tarih arasındaki gün farkı (b - a). */
export function diffDays(a, b) {
  const ms = fromDateKey(b) - fromDateKey(a)
  return Math.round(ms / 86_400_000)
}

/** Bugün dahil son n günün anahtarlarını eskiden yeniye döndürür. */
export function lastNDays(n, today = todayKey()) {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)))
}

export function weekdayShort(key) {
  return fromDateKey(key).toLocaleDateString('tr-TR', { weekday: 'short' })
}

/** "bugün", "yarın", "3 gün sonra" gibi okunabilir metin. */
export function relativeDay(key, today = todayKey()) {
  const diff = diffDays(today, key)
  if (diff < 0) return `${-diff} gün gecikti`
  if (diff === 0) return 'bugün'
  if (diff === 1) return 'yarın'
  return `${diff} gün sonra`
}
