import { addDays, todayKey } from './dates.js'

/**
 * Leitner kutu sistemi
 * Her kutunun tekrar aralığı (gün). Doğru bilinen kart bir üst kutuya çıkar,
 * yanlış bilinen kart 1. kutuya döner.
 */
export const BOX_INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 }
export const BOXES = [1, 2, 3, 4, 5]
export const MAX_BOX = 5

export const BOX_LABELS = {
  1: 'Yeni',
  2: 'Tanıdık',
  3: 'Öğreniliyor',
  4: 'İyi',
  5: 'Öğrenildi',
}

export function isDue(card, today = todayKey()) {
  return card.nextReview <= today
}

/** Bir cevaba göre kartın yeni hâlini döndürür (orijinal kartı değiştirmez). */
export function applyAnswer(card, correct, today = todayKey()) {
  const box = correct ? Math.min(card.box + 1, MAX_BOX) : 1
  return {
    ...card,
    box,
    nextReview: addDays(today, BOX_INTERVALS[box]),
    correct: card.correct + (correct ? 1 : 0),
    wrong: card.wrong + (correct ? 0 : 1),
    lastReviewed: today,
  }
}

/**
 * Tekrar zamanı gelmiş kartları döndürür.
 * Önce düşük kutudakiler (zor kartlar), sonra en çok gecikenler gelir.
 */
export function getDueCards(cards, { deckId = null, limit = Infinity, today = todayKey() } = {}) {
  return cards
    .filter((c) => isDue(c, today) && (!deckId || c.deckId === deckId))
    .sort((a, b) => a.box - b.box || a.nextReview.localeCompare(b.nextReview))
    .slice(0, limit)
}

/** Bir sonraki tekrar tarihi (bugün bekleyen kart yoksa). */
export function getNextReviewDate(cards, today = todayKey()) {
  const upcoming = cards.map((c) => c.nextReview).filter((d) => d > today).sort()
  return upcoming[0] ?? null
}

/**
 * Art arda tekrar yapılan gün sayısı.
 * Bugün henüz tekrar yapılmadıysa seri dünden itibaren sayılır (seri bozulmuş sayılmaz).
 */
export function calcStreak(activity, today = todayKey()) {
  let day = activity[today]?.reviewed > 0 ? today : addDays(today, -1)
  let streak = 0
  while (activity[day]?.reviewed > 0) {
    streak++
    day = addDays(day, -1)
  }
  return streak
}
