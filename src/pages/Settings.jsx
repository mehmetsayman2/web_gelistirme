import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext.js'
import { downloadJson, emptyState, normalizeState } from '../lib/storage.js'
import { mergeSampleCards } from '../lib/seed.js'
import { getDueCards } from '../lib/leitner.js'
import { cls } from '../lib/ui.js'
import Icon from '../components/Icon.jsx'

export default function Settings() {
  const { state, dispatch } = useApp()
  const { settings } = state
  const fileRef = useRef(null)
  const [message, setMessage] = useState(null) // { type: 'ok' | 'error', text }

  const setTheme = (theme) => dispatch({ type: 'settings/update', settings: { theme } })

  async function handleImport(e) {
    const file = e.target.files?.[0]
    e.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!file) return
    try {
      const imported = normalizeState(JSON.parse(await file.text()))
      const ok = confirm(
        `${imported.decks.length} deste ve ${imported.cards.length} kart içe aktarılacak. Mevcut verilerin yerini alacak. Devam edilsin mi?`,
      )
      if (!ok) return
      dispatch({ type: 'state/replace', state: imported })
      setMessage({ type: 'ok', text: `${imported.cards.length} kart içe aktarıldı.` })
    } catch (error) {
      setMessage({ type: 'error', text: `İçe aktarılamadı: ${error.message}` })
    }
  }

  // Mevcut kartları silmeden, eksik örnek kelimeleri ekler
  function addSample() {
    const { state: merged, added } = mergeSampleCards(state)
    if (added === 0) {
      setMessage({ type: 'ok', text: 'Tüm örnek kelimeler zaten eklenmiş.' })
      return
    }
    dispatch({ type: 'state/replace', state: merged })
    const dueToday = getDueCards(merged.cards).length
    setMessage({ type: 'ok', text: `${added} örnek kelime eklendi. Bugün tekrar edilecek kart sayısı: ${dueToday}.` })
  }

  function resetAll() {
    if (!confirm('Tüm desteler, kartlar ve istatistikler kalıcı olarak silinecek. Emin misin?')) return
    dispatch({ type: 'state/replace', state: emptyState(settings) })
    setMessage({ type: 'ok', text: 'Tüm veriler silindi.' })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className={cls.h1}>Ayarlar</h1>

      {message && (
        <p
          role="status"
          className={`rounded-xl px-4 py-3 text-sm ${
            message.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-400/10 dark:text-rose-200'
          }`}
        >
          {message.text}
        </p>
      )}

      <Section title="Görünüm">
        <Row label="Tema" description="Açık veya koyu renk düzeni.">
          <div className="inline-flex rounded-xl border border-stone-300 p-1 dark:border-stone-700" role="radiogroup" aria-label="Tema">
            {[
              { value: 'light', label: 'Açık', icon: 'sun' },
              { value: 'dark', label: 'Koyu', icon: 'moon' },
            ].map((t) => (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={settings.theme === t.value}
                onClick={() => setTheme(t.value)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  settings.theme === t.value
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white'
                }`}
              >
                <Icon name={t.icon} className="size-4" /> {t.label}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="Çalışma">
        <Row label="Günlük tekrar limiti" description="Bir oturumda en fazla kaç kart sorulsun (5–200).">
          <input
            type="number"
            min={5}
            max={200}
            step={5}
            className={`${cls.input} w-24 text-center`}
            defaultValue={settings.dailyLimit}
            key={settings.dailyLimit}
            onBlur={(e) => dispatch({ type: 'settings/update', settings: { dailyLimit: e.target.value } })}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            aria-label="Günlük tekrar limiti"
          />
        </Row>
      </Section>

      <Section title="Veriler">
        <Row label="Dışa aktar" description="Tüm verilerini JSON dosyası olarak yedekle.">
          <button type="button" className={cls.btnSecondary} onClick={() => downloadJson(state)}>
            <Icon name="download" className="size-4" /> İndir
          </button>
        </Row>
        <Row label="İçe aktar" description="Daha önce aldığın bir yedeği geri yükle.">
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
          <button type="button" className={cls.btnSecondary} onClick={() => fileRef.current?.click()}>
            <Icon name="upload" className="size-4" /> Dosya seç
          </button>
        </Row>
        <Row
          label="Örnek kelimeler"
          description="Orta seviye (B1-B2) İngilizce örnek kelimeleri ekle. Mevcut kartların silinmez."
        >
          <button type="button" className={cls.btnSecondary} onClick={addSample}>
            <Icon name="plus" className="size-4" /> Ekle
          </button>
        </Row>
        <Row label="Her şeyi sil" description="Bu işlem geri alınamaz.">
          <button type="button" className={cls.btnDanger} onClick={resetAll}>
            <Icon name="trash" className="size-4" /> Sil
          </button>
        </Row>
      </Section>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className={`${cls.panel} p-0`}>
      <h2 className="border-b border-stone-200 px-5 py-3 font-display text-lg font-semibold dark:border-stone-800">{title}</h2>
      <div className="divide-y divide-stone-200 dark:divide-stone-800">{children}</div>
    </section>
  )
}

function Row({ label, description, children }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium">{label}</p>
        <p className={`text-sm ${cls.muted}`}>{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
