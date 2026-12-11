import { applyAnswer } from '../lib/leitner.js'
import { todayKey } from '../lib/dates.js'
import { clampLimit, createId } from '../lib/storage.js'

/**
 * Uygulamanın tüm veri değişiklikleri bu reducer üzerinden geçer.
 * Böylece LocalStorage'a yazma işi tek bir yerde (AppProvider) yapılır.
 */
export function appReducer(state, action) {
  switch (action.type) {
    case 'deck/add': {
      const deck = {
        id: createId('d'),
        name: action.name.trim(),
        color: action.color,
        createdAt: new Date().toISOString(),
      }
      return { ...state, decks: [...state.decks, deck] }
    }

    case 'deck/update':
      return {
        ...state,
        decks: state.decks.map((d) =>
          d.id === action.id ? { ...d, name: action.name.trim(), color: action.color } : d,
        ),
      }

    case 'deck/delete':
      // Deste silinince içindeki kartlar da silinir
      return {
        ...state,
        decks: state.decks.filter((d) => d.id !== action.id),
        cards: state.cards.filter((c) => c.deckId !== action.id),
      }

    case 'card/add': {
      const card = {
        id: createId('c'),
        deckId: action.deckId,
        word: action.word.trim(),
        meaning: action.meaning.trim(),
        example: action.example.trim(),
        box: 1,
        nextReview: todayKey(),
        correct: 0,
        wrong: 0,
        lastReviewed: null,
        createdAt: new Date().toISOString(),
      }
      return { ...state, cards: [card, ...state.cards] }
    }

    case 'card/update':
      return {
        ...state,
        cards: state.cards.map((c) =>
          c.id === action.id
            ? {
                ...c,
                deckId: action.deckId,
                word: action.word.trim(),
                meaning: action.meaning.trim(),
                example: action.example.trim(),
              }
            : c,
        ),
      }

    case 'card/delete':
      return { ...state, cards: state.cards.filter((c) => c.id !== action.id) }

    case 'card/reset':
      // Kartı 1. kutuya geri gönderir ve bugün tekrara açar
      return {
        ...state,
        cards: state.cards.map((c) =>
          c.id === action.id ? { ...c, box: 1, nextReview: todayKey() } : c,
        ),
      }

    case 'review/answer': {
      const today = todayKey()
      const day = state.activity[today] ?? { reviewed: 0, correct: 0 }
      return {
        ...state,
        cards: state.cards.map((c) => (c.id === action.id ? applyAnswer(c, action.correct, today) : c)),
        activity: {
          ...state.activity,
          [today]: { reviewed: day.reviewed + 1, correct: day.correct + (action.correct ? 1 : 0) },
        },
      }
    }

    case 'settings/update': {
      const settings = { ...state.settings, ...action.settings }
      settings.dailyLimit = clampLimit(settings.dailyLimit)
      return { ...state, settings }
    }

    case 'state/replace':
      return action.state

    default:
      throw new Error(`Bilinmeyen işlem: ${action.type}`)
  }
}
