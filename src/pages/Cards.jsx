import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useApp } from '../context/AppContext.js'
import { BOXES, BOX_LABELS } from '../lib/leitner.js'
import { relativeDay, todayKey } from '../lib/dates.js'
import { cls } from '../lib/ui.js'
import { BoxBadge, DeckBadge } from '../components/Badges.jsx'
import CardForm from '../components/CardForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'

const normalize = (s) => s.toLocaleLowerCase('tr').trim()

export default function Cards() {
  const { state, dispatch, deckMap } = useApp()
  const { cards, decks } = state
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [box, setBox] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | kart nesnesi

  // Deste filtresi URL'de tutulur: /kartlar?deste=<id>
  const deckFilter = deckMap.has(params.get('deste')) ? params.get('deste') : ''
  const setDeckFilter = (id) => setParams(id ? { deste: id } : {}, { replace: true })

  const filtered = useMemo(() => {
    const q = normalize(query)
    return cards.filter(
      (c) =>
        (!deckFilter || c.deckId === deckFilter) &&
        (!box || c.box === Number(box)) &&
        (!q || normalize(c.word).includes(q) || normalize(c.meaning).includes(q)),
    )
  }, [cards, deckFilter, box, query])

  const today = todayKey()
  const hasFilters = query || box || deckFilter

  function handleSubmit(values, { keepOpen }) {
    if (editing === 'new') dispatch({ type: 'card/add', ...values })
    else dispatch({ type: 'card/update', id: editing.id, ...values })
    if (!keepOpen) setEditing(null)
  }

  function handleDelete(card) {
    if (confirm(`"${card.word}" kartı silinsin mi?`)) dispatch({ type: 'card/delete', id: card.id })
  }

  if (decks.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className={cls.h1}>Kartlar</h1>
        <EmptyState
          icon="box"
          title="Önce bir deste oluştur"
          action={
            <Link to="/desteler" className={cls.btnPrimary}>
              <Icon name="plus" className="size-4" /> Deste oluştur
            </Link>
          }
        >
          Kartlar destelerin içinde durur. Örneğin "İngilizce: İş" veya "Almanca: A1" gibi bir deste oluşturabilirsin.
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={cls.h1}>Kartlar</h1>
          <p className={`mt-1 ${cls.muted}`}>
            {hasFilters ? `${filtered.length} / ${cards.length} kart gösteriliyor` : `${cards.length} kart`}
          </p>
        </div>
        <button type="button" className={cls.btnPrimary} onClick={() => setEditing('new')}>
          <Icon name="plus" className="size-4" /> Yeni kart
        </button>
      </div>

      {/* Filtreler */}
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">Ara</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            className={`${cls.input} pl-9`}
            placeholder="Kelime veya anlam ara…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          <span className="sr-only">Deste</span>
          <select className={cls.input} value={deckFilter} onChange={(e) => setDeckFilter(e.target.value)}>
            <option value="">Tüm desteler</option>
            {decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Kutu</span>
          <select className={cls.input} value={box} onChange={(e) => setBox(e.target.value)}>
            <option value="">Tüm kutular</option>
            {BOXES.map((b) => (
              <option key={b} value={b}>
                Kutu {b} · {BOX_LABELS[b]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        cards.length === 0 ? (
          <EmptyState
            title="Henüz kart yok"
            action={
              <button type="button" className={cls.btnPrimary} onClick={() => setEditing('new')}>
                <Icon name="plus" className="size-4" /> İlk kartı ekle
              </button>
            }
          >
            Öğrenmek istediğin kelimeyi, anlamını ve istersen bir örnek cümleyi ekle.
          </EmptyState>
        ) : (
          <EmptyState
            icon="search"
            title="Sonuç bulunamadı"
            action={
              <button
                type="button"
                className={cls.btnSecondary}
                onClick={() => {
                  setQuery('')
                  setBox('')
                  setDeckFilter('')
                }}
              >
                Filtreleri temizle
              </button>
            }
          >
            Aramanı veya filtreleri değiştirmeyi dene.
          </EmptyState>
        )
      ) : (
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
          {filtered.map((card) => (
            <li key={card.id} className="group flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-6 sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-lg font-semibold">{card.word}</span>
                  <span className="text-stone-600 dark:text-stone-300">{card.meaning}</span>
                </div>
                {card.example && <p className={`mt-1 truncate text-sm italic ${cls.muted}`}>{card.example}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <DeckBadge deck={deckMap.get(card.deckId)} />
                  <BoxBadge box={card.box} />
                  <span className={`text-xs ${card.nextReview <= today ? 'font-medium text-amber-700 dark:text-amber-400' : cls.muted}`}>
                    Tekrar: {relativeDay(card.nextReview, today)}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 gap-1 sm:opacity-60 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                {card.box > 1 && (
                  <button
                    type="button"
                    className={cls.btnIcon}
                    title="1. kutuya geri gönder"
                    aria-label={`${card.word} kartını 1. kutuya geri gönder`}
                    onClick={() => dispatch({ type: 'card/reset', id: card.id })}
                  >
                    <Icon name="undo" className="size-4" />
                  </button>
                )}
                <button type="button" className={cls.btnIcon} aria-label={`${card.word} kartını düzenle`} onClick={() => setEditing(card)}>
                  <Icon name="pencil" className="size-4" />
                </button>
                <button
                  type="button"
                  className={`${cls.btnIcon} hover:text-rose-600 dark:hover:text-rose-400`}
                  aria-label={`${card.word} kartını sil`}
                  onClick={() => handleDelete(card)}
                >
                  <Icon name="trash" className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? 'Yeni kart' : 'Kartı düzenle'} onClose={() => setEditing(null)}>
        {editing !== null && (
          <CardForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            decks={decks}
            cards={cards}
            defaultDeckId={deckFilter || undefined}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </div>
  )
}
