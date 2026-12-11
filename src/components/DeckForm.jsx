import { useState } from 'react'
import { cls, DECK_COLORS } from '../lib/ui.js'

export default function DeckForm({ initial, decks, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [color, setColor] = useState(initial?.color ?? 'amber')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Deste adı boş olamaz.')
    const taken = decks.some(
      (d) => d.id !== initial?.id && d.name.toLocaleLowerCase('tr') === trimmed.toLocaleLowerCase('tr'),
    )
    if (taken) return setError('Bu adda bir deste zaten var.')
    onSubmit({ name: trimmed, color })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="deck-name" className={cls.label}>
          Deste adı
        </label>
        <input
          id="deck-name"
          className={cls.input}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
          placeholder="ör. İspanyolca: Seyahat"
          autoFocus
          autoComplete="off"
          maxLength={40}
        />
        {error && <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
      </div>

      <fieldset>
        <legend className={cls.label}>Renk</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(DECK_COLORS).map(([key, c]) => (
            <label
              key={key}
              className="cursor-pointer rounded-full p-1 ring-2 ring-transparent has-checked:ring-stone-900 has-focus-visible:ring-amber-500 dark:has-checked:ring-stone-100"
              title={c.label}
            >
              <input
                type="radio"
                name="deck-color"
                value={key}
                checked={color === key}
                onChange={() => setColor(key)}
                className="sr-only"
              />
              <span className={`block size-7 rounded-full ${c.dot}`} />
              <span className="sr-only">{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" className={cls.btnSecondary} onClick={onCancel}>
          Vazgeç
        </button>
        <button type="submit" className={cls.btnPrimary}>
          {initial ? 'Kaydet' : 'Deste oluştur'}
        </button>
      </div>
    </form>
  )
}
