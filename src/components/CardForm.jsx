import { useRef, useState } from 'react'
import { cls } from '../lib/ui.js'

const EMPTY = { word: '', meaning: '', example: '' }

/**
 * Kart ekleme / düzenleme formu.
 * Yeni kart eklerken "Ekle ve devam et" ile modal kapanmadan art arda kart girilebilir.
 */
export default function CardForm({ initial, decks, cards, defaultDeckId, onSubmit, onCancel }) {
  const isEdit = Boolean(initial)
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    deckId: initial?.deckId ?? defaultDeckId ?? decks[0]?.id ?? '',
    ...(initial && { word: initial.word, meaning: initial.meaning, example: initial.example }),
  }))
  const [errors, setErrors] = useState({})
  const [savedCount, setSavedCount] = useState(0)
  const wordRef = useRef(null)

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  function validate() {
    const next = {}
    if (!values.word.trim()) next.word = 'Kelime boş olamaz.'
    if (!values.meaning.trim()) next.meaning = 'Anlam boş olamaz.'
    if (!values.deckId) next.deckId = 'Bir deste seçin.'

    const duplicate = cards.find(
      (c) =>
        c.id !== initial?.id &&
        c.deckId === values.deckId &&
        c.word.trim().toLocaleLowerCase('tr') === values.word.trim().toLocaleLowerCase('tr'),
    )
    if (values.word.trim() && duplicate) next.word = 'Bu kelime bu destede zaten var.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e, keepOpen = false) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(values, { keepOpen })
    if (keepOpen) {
      setValues((v) => ({ ...EMPTY, deckId: v.deckId }))
      setSavedCount((n) => n + 1)
      wordRef.current?.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field label="Kelime" error={errors.word} id="card-word">
        <input
          ref={wordRef}
          id="card-word"
          className={cls.input}
          value={values.word}
          onChange={update('word')}
          placeholder="ör. resilient"
          autoFocus
          autoComplete="off"
        />
      </Field>

      <Field label="Anlamı" error={errors.meaning} id="card-meaning">
        <input
          id="card-meaning"
          className={cls.input}
          value={values.meaning}
          onChange={update('meaning')}
          placeholder="ör. dayanıklı, çabuk toparlanan"
          autoComplete="off"
        />
      </Field>

      <Field label="Örnek cümle (isteğe bağlı)" id="card-example">
        <textarea
          id="card-example"
          className={`${cls.input} min-h-20 resize-y`}
          value={values.example}
          onChange={update('example')}
          placeholder="ör. Children are often more resilient than adults."
        />
      </Field>

      <Field label="Deste" error={errors.deckId} id="card-deck">
        <select id="card-deck" className={cls.input} value={values.deckId} onChange={update('deckId')}>
          {decks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>

      {savedCount > 0 && (
        <p className="text-sm text-emerald-700 dark:text-emerald-300" role="status">
          {savedCount} kart eklendi. Sıradaki kelimeyi yazabilirsiniz.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" className={cls.btnSecondary} onClick={onCancel}>
          {savedCount > 0 ? 'Bitti' : 'Vazgeç'}
        </button>
        {!isEdit && (
          <button type="button" className={cls.btnSecondary} onClick={(e) => handleSubmit(e, true)}>
            Ekle ve devam et
          </button>
        )}
        <button type="submit" className={cls.btnPrimary}>
          {isEdit ? 'Kaydet' : 'Ekle'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, error, id, children }) {
  return (
    <div>
      <label htmlFor={id} className={cls.label}>
        {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}
