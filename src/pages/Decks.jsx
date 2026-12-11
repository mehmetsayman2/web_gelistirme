import { useState } from 'react'
import { Link } from 'react-router'
import { useApp } from '../context/AppContext.js'
import { isDue, MAX_BOX } from '../lib/leitner.js'
import { todayKey } from '../lib/dates.js'
import { btn, cls, DECK_COLORS } from '../lib/ui.js'
import DeckForm from '../components/DeckForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'

export default function Decks() {
  const { state, dispatch } = useApp()
  const { decks, cards } = state
  const [editing, setEditing] = useState(null) // null | 'new' | deste nesnesi
  const today = todayKey()

  function handleSubmit(values) {
    if (editing === 'new') dispatch({ type: 'deck/add', ...values })
    else dispatch({ type: 'deck/update', id: editing.id, ...values })
    setEditing(null)
  }

  function handleDelete(deck, count) {
    const msg = count
      ? `"${deck.name}" destesi ve içindeki ${count} kart silinecek. Emin misin?`
      : `"${deck.name}" destesi silinsin mi?`
    if (confirm(msg)) dispatch({ type: 'deck/delete', id: deck.id })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={cls.h1}>Desteler</h1>
          <p className={`mt-1 ${cls.muted}`}>Kelimelerini dile veya konuya göre grupla.</p>
        </div>
        <button type="button" className={cls.btnPrimary} onClick={() => setEditing('new')}>
          <Icon name="plus" className="size-4" /> Yeni deste
        </button>
      </div>

      {decks.length === 0 ? (
        <EmptyState
          icon="box"
          title="Henüz deste yok"
          action={
            <button type="button" className={cls.btnPrimary} onClick={() => setEditing('new')}>
              <Icon name="plus" className="size-4" /> İlk desteni oluştur
            </button>
          }
        >
          Örneğin "İngilizce: İş", "Almanca: A1" ya da "Sınav kelimeleri".
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((deck) => {
            const deckCards = cards.filter((c) => c.deckId === deck.id)
            const due = deckCards.filter((c) => isDue(c, today)).length
            const learned = deckCards.filter((c) => c.box === MAX_BOX).length
            const pct = deckCards.length ? Math.round((learned / deckCards.length) * 100) : 0
            const color = DECK_COLORS[deck.color] ?? DECK_COLORS.amber

            return (
              <li key={deck.id} className={`${cls.panel} relative flex flex-col overflow-hidden`}>
                <span className={`absolute inset-x-0 top-0 h-1.5 ${color.strip}`} aria-hidden="true" />
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold">{deck.name}</h2>
                  <div className="-mr-2 -mt-1 flex">
                    <button type="button" className={cls.btnIcon} aria-label={`${deck.name} destesini düzenle`} onClick={() => setEditing(deck)}>
                      <Icon name="pencil" className="size-4" />
                    </button>
                    <button
                      type="button"
                      className={`${cls.btnIcon} hover:text-rose-600 dark:hover:text-rose-400`}
                      aria-label={`${deck.name} destesini sil`}
                      onClick={() => handleDelete(deck, deckCards.length)}
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <Metric label="Kart" value={deckCards.length} />
                  <Metric label="Bugün" value={due} highlight={due > 0} />
                  <Metric label="Öğrenildi" value={learned} />
                </dl>

                <div className="mt-4">
                  <div className={`mb-1 flex justify-between text-xs ${cls.muted}`}>
                    <span>İlerleme</span>
                    <span>%{pct}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div className={`h-full rounded-full ${color.strip}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link to={`/kartlar?deste=${deck.id}`} className={btn('secondary', 'sm')}>
                    Kartlar
                  </Link>
                  {due > 0 ? (
                    <Link to={`/tekrar?deste=${deck.id}`} className={btn('primary', 'sm')}>
                      Çalış ({due})
                    </Link>
                  ) : (
                    <button type="button" className={btn('primary', 'sm')} disabled>
                      <Icon name="check" className="size-4" /> Tamam
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? 'Yeni deste' : 'Desteyi düzenle'} onClose={() => setEditing(null)}>
        {editing !== null && (
          <DeckForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            decks={decks}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  )
}

function Metric({ label, value, highlight = false }) {
  return (
    <div className="rounded-xl bg-stone-50 py-2.5 dark:bg-stone-800/60">
      <dd className={`font-display text-2xl font-semibold tabular-nums ${highlight ? 'text-amber-600 dark:text-amber-400' : ''}`}>{value}</dd>
      <dt className={`text-xs ${cls.muted}`}>{label}</dt>
    </div>
  )
}
