import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useApp } from '../context/AppContext.js'
import { getDueCards, getNextReviewDate, MAX_BOX } from '../lib/leitner.js'
import { relativeDay } from '../lib/dates.js'
import { BOX_STYLES, btn, cls } from '../lib/ui.js'
import { BoxBadge, DeckBadge } from '../components/Badges.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

// Deste filtresi değişince oturum sıfırdan başlasın diye key veriyoruz
export default function ReviewPage() {
  const [params] = useSearchParams()
  const deckId = params.get('deste')
  return <ReviewSession key={deckId ?? 'all'} deckId={deckId} />
}

function ReviewSession({ deckId }) {
  const { state, dispatch, deckMap } = useApp()
  const deck = deckId ? deckMap.get(deckId) : null

  // Oturum başında kuyruk sabitlenir; cevaplanan kartlar kuyruktan düşmez, sırayla ilerlenir.
  const newSession = () => ({
    queue: getDueCards(state.cards, { deckId, limit: state.settings.dailyLimit }).map((c) => c.id),
    index: 0,
    flipped: false,
    results: [],
  })
  const [session, setSession] = useState(newSession)

  const cardsById = useMemo(() => new Map(state.cards.map((c) => [c.id, c])), [state.cards])
  const { queue, index, flipped, results } = session
  const current = index < queue.length ? cardsById.get(queue[index]) : null
  const finished = queue.length > 0 && index >= queue.length

  // Çıkış animasyonu oynarken 'correct' veya 'wrong', aksi hâlde null
  const [exit, setExit] = useState(null)
  const timerRef = useRef(null)
  useEffect(() => () => clearTimeout(timerRef.current), [])

  const flip = () => setSession((s) => ({ ...s, flipped: true }))

  const answer = (correct) => {
    if (!current || exit) return // animasyon bitmeden ikinci cevap verilemesin
    const { id, box: from } = current
    // Cevabı hemen kaydet; sayfadan çıkılsa bile kaybolmasın
    dispatch({ type: 'review/answer', id, correct })
    setExit(correct ? 'correct' : 'wrong')

    // Hareket azaltma ayarı açık olan kullanıcılar için bekleme kısa tutulur
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const delay = reduceMotion ? 120 : correct ? 520 : 720

    timerRef.current = setTimeout(() => {
      setExit(null)
      setSession((s) => ({
        ...s,
        index: s.index + 1,
        flipped: false,
        results: [...s.results, { id, correct, from }],
      }))
    }, delay)
  }

  // Klavye kısayolları: Boşluk/Enter = çevir, → = bildim, ← = bilemedim
  useEffect(() => {
    if (!current || exit) return
    function onKey(e) {
      if (e.target.closest('input, textarea, select, dialog')) return
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        flip()
      } else if (flipped && e.key === 'ArrowRight') {
        answer(true)
      } else if (flipped && e.key === 'ArrowLeft') {
        answer(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const header = (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <h1 className={cls.h1}>Tekrar</h1>
        {deck && <DeckBadge deck={deck} />}
      </div>
      {deck && (
        <Link to="/tekrar" className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-400">
          Tüm desteler
        </Link>
      )}
    </div>
  )

  // Bekleyen kart yok
  if (queue.length === 0) {
    const scope = deckId ? state.cards.filter((c) => c.deckId === deckId) : state.cards
    const next = getNextReviewDate(scope)
    return (
      <div>
        {header}
        <EmptyState
          icon="check"
          title={scope.length ? 'Şu an tekrar edilecek kart yok' : 'Burada henüz kart yok'}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/" className={cls.btnSecondary}>
                Ana sayfa
              </Link>
              <Link to="/kartlar" className={cls.btnPrimary}>
                <Icon name="plus" className="size-4" /> Kart ekle
              </Link>
            </div>
          }
        >
          {next ? `Sıradaki tekrar ${relativeDay(next)}. Bu arada yeni kelimeler ekleyebilirsin.` : 'Kart ekleyince burada tekrar edebilirsin.'}
        </EmptyState>
      </div>
    )
  }

  // Oturum özeti
  if (finished) {
    const correctCount = results.filter((r) => r.correct).length
    const pct = Math.round((correctCount / results.length) * 100)
    const remaining = getDueCards(state.cards, { deckId }).length

    return (
      <div className="mx-auto max-w-xl">
        {header}
        <section className={`${cls.panel} text-center`}>
          <p className={`text-sm font-medium ${cls.muted}`}>Oturum tamamlandı</p>
          <p className="mt-2 font-display text-6xl font-semibold tabular-nums">%{pct}</p>
          <p className={`mt-2 ${cls.muted}`}>
            {results.length} kartın {correctCount} tanesini bildin.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link to="/" className={cls.btnSecondary}>
              Ana sayfa
            </Link>
            {remaining > 0 && (
              <button type="button" className={cls.btnPrimary} onClick={() => setSession(newSession())}>
                Devam et ({remaining} kart)
              </button>
            )}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-3 font-display text-lg font-semibold">Kartlar nereye gitti?</h2>
          <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
            {results.map((r) => {
              const card = cardsById.get(r.id)
              if (!card) return null
              const to = r.correct ? Math.min(r.from + 1, MAX_BOX) : 1
              return (
                <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{card.word}</p>
                    <p className={`truncate text-sm ${cls.muted}`}>{card.meaning}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium">
                    <span className={`rounded-md px-1.5 py-0.5 ${BOX_STYLES[r.from].pill}`}>{r.from}</span>
                    <Icon name="arrowRight" className="size-3.5 text-stone-400" />
                    <span className={`rounded-md px-1.5 py-0.5 ${BOX_STYLES[to].pill}`}>{to}</span>
                    <Icon
                      name={r.correct ? 'check' : 'x'}
                      className={`ml-1 size-4 ${r.correct ? 'text-emerald-600' : 'text-rose-500'}`}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    )
  }

  // Kart silinmişse (başka sekmede vs.) sıradakine geç
  if (!current) {
    return (
      <div>
        {header}
        <button type="button" className={cls.btnPrimary} onClick={() => setSession((s) => ({ ...s, index: s.index + 1 }))}>
          Sıradaki karta geç
        </button>
      </div>
    )
  }

  const progress = (index / queue.length) * 100

  return (
    <div className="mx-auto max-w-xl">
      {header}

      <div className="mb-5">
        <div className={`mb-2 flex justify-between text-sm ${cls.muted}`}>
          <span>
            Kart {index + 1} / {queue.length}
          </span>
          <span>{results.filter((r) => r.correct).length} doğru</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
          role="progressbar"
          aria-valuenow={index}
          aria-valuemin={0}
          aria-valuemax={queue.length}
          aria-label="Oturum ilerlemesi"
        >
          <div className="h-full rounded-full bg-amber-400 transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Çevrilebilir kart */}
      {/* key: her yeni kart sıfırdan, kapalı yüzüyle ve giriş animasyonuyla gelsin (cevap görünmesin) */}
      <div
        key={current.id}
        className={`relative origin-bottom perspective-[1400px] motion-reduce:animate-none ${
          exit === 'correct' ? 'animate-card-correct' : exit === 'wrong' ? 'animate-card-wrong' : 'animate-card-in'
        }`}
      >
        <div
          onClick={() => !flipped && flip()}
          className={`relative h-80 w-full transition-transform duration-500 transform-3d motion-reduce:transition-none ${flipped ? 'rotate-y-180' : 'cursor-pointer'}`}
        >
          <CardFace>
            <div className="absolute left-5 right-5 top-5 flex items-center justify-between gap-2">
              <DeckBadge deck={deckMap.get(current.deckId)} />
              <BoxBadge box={current.box} />
            </div>
            <p className="font-display text-4xl font-semibold tracking-tight break-words sm:text-5xl">{current.word}</p>
            <p className={`absolute bottom-5 text-sm ${cls.muted}`}>Anlamını hatırlıyor musun?</p>
          </CardFace>

          <CardFace back>
            <p className={`text-sm font-medium ${cls.muted}`}>{current.word}</p>
            <p className="mt-2 font-display text-3xl font-semibold tracking-tight break-words sm:text-4xl">{current.meaning}</p>
            {current.example && (
              <p className="mt-5 max-w-md border-l-2 border-amber-400 pl-3 text-left text-stone-600 italic dark:text-stone-300">
                {current.example}
              </p>
            )}
          </CardFace>
        </div>

        {/* Cevap verilince kartın üstünde beliren renkli çerçeve ve damga */}
        {exit && (
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center rounded-3xl ring-4 ${
              exit === 'correct' ? 'ring-emerald-400/70' : 'ring-rose-400/70'
            }`}
            aria-hidden="true"
          >
            <div
              className={`flex animate-stamp flex-col items-center rounded-2xl border-4 px-5 py-3 font-display font-bold backdrop-blur-sm motion-reduce:animate-none ${
                exit === 'correct'
                  ? 'border-emerald-500 bg-emerald-50/80 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'border-rose-500 bg-rose-50/80 text-rose-600 dark:bg-rose-950/70 dark:text-rose-300'
              }`}
            >
              <Icon name={exit === 'correct' ? 'check' : 'x'} className="size-10 stroke-3" />
              <span className="text-sm">→ Kutu {current.box}</span>
            </div>
          </div>
        )}
      </div>

      {/* Ekran okuyucular için cevabın sonucu */}
      <p className="sr-only" role="status">
        {exit === 'correct' ? `Doğru. Kart ${current.box}. kutuya çıktı.` : exit === 'wrong' ? 'Yanlış. Kart 1. kutuya döndü.' : ''}
      </p>

      <div className="mt-6">
        {!flipped ? (
          <button type="button" className={`${btn('primary', 'lg')} w-full`} onClick={flip} autoFocus>
            Cevabı göster
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {/* Klavyeyle cevap verilse de ilgili buton tepki versin */}
            {/* Renk sınıfları çakışmasın diye her durum için ayrı sınıf listesi kullanıyoruz */}
            <button
              type="button"
              className={`${cls.btnBase} ${cls.btnLg} border ${
                exit === 'wrong'
                  ? 'animate-nudge border-rose-400 bg-rose-50 text-rose-700 motion-reduce:animate-none dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-300'
                  : 'border-stone-300 bg-white text-rose-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-rose-300 dark:hover:bg-stone-800'
              }`}
              onClick={() => answer(false)}
            >
              <Icon name="x" className="size-4" /> Bilemedim
            </button>
            <button
              type="button"
              className={
                exit === 'correct'
                  ? `${cls.btnBase} ${cls.btnLg} animate-pop bg-emerald-400 text-stone-950 motion-reduce:animate-none`
                  : btn('primary', 'lg')
              }
              onClick={() => answer(true)}
            >
              <Icon name="check" className="size-4" /> Bildim
            </button>
          </div>
        )}
        <p className={`mt-4 hidden text-center text-xs sm:block ${cls.muted}`}>
          Kısayollar: <Kbd>Boşluk</Kbd> çevir · <Kbd>←</Kbd> bilemedim · <Kbd>→</Kbd> bildim
        </p>
      </div>
    </div>
  )
}

function CardFace({ back = false, children }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-lg shadow-stone-900/5 backface-hidden dark:border-stone-800 dark:bg-stone-900 dark:shadow-none ${
        back ? 'rotate-y-180' : ''
      }`}
    >
      {children}
    </div>
  )
}

function Kbd({ children }) {
  return (
    <kbd className="rounded border border-stone-300 bg-white px-1.5 py-0.5 font-sans text-[11px] dark:border-stone-700 dark:bg-stone-800">
      {children}
    </kbd>
  )
}
