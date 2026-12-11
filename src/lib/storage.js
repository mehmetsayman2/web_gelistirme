import { MAX_BOX } from './leitner.js'
import { todayKey } from './dates.js'
import { DECK_COLORS } from './ui.js'

export const STORAGE_KEY = 'kelime-kutusu:v1'

export const DEFAULT_SETTINGS = { theme: 'light', dailyLimit: 30 }

export function createId(prefix) {
  const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
  return `${prefix}_${random.replaceAll('-', '').slice(0, 12)}`
}

export function emptyState(settings = DEFAULT_SETTINGS) {
  return { decks: [], cards: [], activity: {}, settings: { ...settings } }
}

/** LocalStorage'dan veriyi okur. Hiç kayıt yoksa veya bozuksa null döner. */
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return normalizeState(JSON.parse(raw))
  } catch (error) {
    console.warn('Kayıtlı veri okunamadı:', error)
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Veri kaydedilemedi:', error)
  }
}

const isText = (v) => typeof v === 'string' && v.trim().length > 0
const isDateKey = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)

/**
 * Dışarıdan gelen (LocalStorage veya içe aktarılan JSON) veriyi doğrular,
 * eksik alanları tamamlar. Geçersizse hata fırlatır.
 */
export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.decks) || !Array.isArray(raw.cards)) {
    throw new Error('Dosya Kelime Kutusu biçiminde değil.')
  }

  const now = new Date().toISOString()

  const decks = raw.decks
    .filter((d) => d && isText(d.id) && isText(d.name))
    .map((d) => ({
      id: d.id,
      name: d.name.trim(),
      color: d.color in DECK_COLORS ? d.color : 'amber',
      createdAt: d.createdAt ?? now,
    }))

  const deckIds = new Set(decks.map((d) => d.id))

  const cards = raw.cards
    .filter((c) => c && isText(c.id) && isText(c.word) && isText(c.meaning) && deckIds.has(c.deckId))
    .map((c) => ({
      id: c.id,
      deckId: c.deckId,
      word: c.word.trim(),
      meaning: c.meaning.trim(),
      example: typeof c.example === 'string' ? c.example.trim() : '',
      box: Number.isInteger(c.box) ? Math.min(Math.max(c.box, 1), MAX_BOX) : 1,
      nextReview: isDateKey(c.nextReview) ? c.nextReview : todayKey(),
      correct: Number(c.correct) || 0,
      wrong: Number(c.wrong) || 0,
      lastReviewed: isDateKey(c.lastReviewed) ? c.lastReviewed : null,
      createdAt: c.createdAt ?? now,
    }))

  const activity = {}
  if (raw.activity && typeof raw.activity === 'object') {
    for (const [day, value] of Object.entries(raw.activity)) {
      if (isDateKey(day) && value) {
        activity[day] = { reviewed: Number(value.reviewed) || 0, correct: Number(value.correct) || 0 }
      }
    }
  }

  const settings = { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) }
  if (!['light', 'dark'].includes(settings.theme)) settings.theme = DEFAULT_SETTINGS.theme
  settings.dailyLimit = clampLimit(settings.dailyLimit)

  return { decks, cards, activity, settings }
}

export function clampLimit(value) {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.dailyLimit
  return Math.min(Math.max(n, 5), 200)
}

/** Veriyi JSON dosyası olarak indirir. */
export function downloadJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `kelime-kutusu-${todayKey()}.json`
  link.click()
  URL.revokeObjectURL(url)
}
