import { Link } from 'react-router'
import { useApp } from '../context/AppContext.js'
import { calcStreak, getDueCards, getNextReviewDate, MAX_BOX } from '../lib/leitner.js'
import { fromDateKey, relativeDay, todayKey } from '../lib/dates.js'
import { btn, cls } from '../lib/ui.js'
import { ActivityChart, BoxChart } from '../components/Charts.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

export default function Dashboard() {
  const { state } = useApp()
  const { cards, activity, settings } = state
  const today = todayKey()

  const due = getDueCards(cards, { today })
  const sessionSize = Math.min(due.length, settings.dailyLimit)
  const streak = calcStreak(activity, today)
  const learned = cards.filter((c) => c.box === MAX_BOX).length
  const todayStats = activity[today] ?? { reviewed: 0, correct: 0 }
  const accuracy = todayStats.reviewed ? Math.round((todayStats.correct / todayStats.reviewed) * 100) : null
  const nextDate = getNextReviewDate(cards, today)

  if (cards.length === 0) {
    return (
      <div className="space-y-8">
        <h1 className={cls.h1}>Hoş geldin!</h1>
        <EmptyState
          title="Henüz hiç kartın yok"
          action={
            <Link to="/kartlar" className={cls.btnPrimary}>
              <Icon name="plus" className="size-4" /> İlk kartını ekle
            </Link>
          }
        >
          Öğrenmek istediğin kelimeleri kart olarak ekle. Kelime Kutusu hangisini ne zaman tekrar etmen gerektiğini
          senin yerine hesaplar.
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Bugünün tekrarı */}
      <section className="relative overflow-hidden rounded-3xl bg-stone-900 p-6 text-white sm:p-8 dark:bg-stone-900 dark:ring-1 dark:ring-stone-800">
        <div className="absolute -right-10 -top-10 size-48 rounded-full bg-amber-400/20 blur-2xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-amber-300">
              {fromDateKey(today).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            {due.length > 0 ? (
              <>
                <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  {due.length} kart seni bekliyor
                </h1>
                <p className="mt-2 text-stone-300">
                  {due.length > sessionSize
                    ? `Günlük limitin ${settings.dailyLimit}; bu oturumda ${sessionSize} kart çalışacaksın.`
                    : `Yaklaşık ${Math.max(1, Math.round(sessionSize * 0.25))} dakika sürer.`}
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Bugünlük bu kadar!</h1>
                <p className="mt-2 text-stone-300">
                  Tüm tekrarlarını bitirdin.
                  {nextDate && ` Sıradaki tekrar ${relativeDay(nextDate, today)}.`}
                </p>
              </>
            )}
          </div>
          {due.length > 0 ? (
            <Link to="/tekrar" className={btn('primary', 'lg')}>
              Tekrara başla <Icon name="arrowRight" className="size-4" />
            </Link>
          ) : (
            <Link
              to="/kartlar"
              className={`${cls.btnBase} border border-stone-700 bg-stone-800 px-4 py-2.5 text-sm text-white hover:bg-stone-700`}
            >
              <Icon name="plus" className="size-4" /> Yeni kelime ekle
            </Link>
          )}
        </div>
      </section>

      {/* Özet kartları */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Özet">
        <Stat label="Günlük seri" value={`${streak} gün`} icon="flame" accent={streak > 0} />
        <Stat label="Toplam kart" value={cards.length} icon="cards" />
        <Stat label="Öğrenilen" value={learned} hint={`${Math.round((learned / cards.length) * 100)}%`} icon="check" />
        <Stat
          label="Bugün doğru"
          value={accuracy === null ? '—' : `%${accuracy}`}
          hint={todayStats.reviewed ? `${todayStats.correct}/${todayStats.reviewed}` : 'henüz tekrar yok'}
          icon="sparkle"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={cls.panel}>
          <h2 className="font-display text-lg font-semibold">Kutular</h2>
          <p className={`mb-5 text-sm ${cls.muted}`}>Doğru bildiğin kart bir üst kutuya çıkar ve daha seyrek sorulur.</p>
          <BoxChart cards={cards} />
        </section>

        <section className={cls.panel}>
          <h2 className="font-display text-lg font-semibold">Son 7 gün</h2>
          <p className={`mb-5 text-sm ${cls.muted}`}>Her gün yapılan tekrar sayısı.</p>
          <ActivityChart activity={activity} />
        </section>
      </div>
    </div>
  )
}

function Stat({ label, value, hint, icon, accent = false }) {
  return (
    <div className={cls.panel}>
      <div className="flex items-center justify-between">
        <span className={`text-sm ${cls.muted}`}>{label}</span>
        <Icon name={icon} className={`size-4 ${accent ? 'text-orange-500' : 'text-stone-400'}`} />
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-display text-2xl font-semibold tabular-nums sm:text-3xl">{value}</span>
        {hint && <span className={`text-xs ${cls.muted}`}>{hint}</span>}
      </div>
    </div>
  )
}
