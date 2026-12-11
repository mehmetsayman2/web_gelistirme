import { addDays, todayKey } from './dates.js'
import { createId, DEFAULT_SETTINGS } from './storage.js'

// Uygulama boş görünmesin diye orta seviye (B1-B2) İngilizce örnek desteler.
// Her satır: [kelime, anlam, örnek cümle, kutu, kaç gün sonra tekrar (0 = bugün)]
const SAMPLE_DECKS = [
  {
    name: 'İngilizce: Günlük Hayat',
    color: 'amber',
    rows: [
      ['afford', '(parası) yetmek, karşılayabilmek', "I can't afford a new phone right now.", 1, 0],
      ['convenient', 'uygun, elverişli', 'Is Monday morning convenient for you?', 1, 0],
      ['appointment', 'randevu', 'I have a dentist appointment tomorrow.', 1, 0],
      ['crowded', 'kalabalık', 'The metro is always crowded at 6 pm.', 2, 0],
      ['annoying', 'sinir bozucu', 'That noise from upstairs is really annoying.', 1, 1],
      ['refund', 'para iadesi', 'The shop gave me a full refund.', 1, 1],
      ['ingredient', 'malzeme (yemekte)', 'Eggs are the main ingredient in this recipe.', 2, 1],
      ['exhausted', 'çok yorgun, bitkin', 'I was exhausted after the long trip.', 2, 2],
      ['mess', 'dağınıklık, karmaşa', 'Sorry about the mess in my room.', 2, 2],
      ['neighbourhood', 'mahalle, semt', 'There are lots of nice cafés in my neighbourhood.', 3, 2],
      ['delay', 'gecikme; ertelemek', 'Our flight had a two-hour delay.', 3, 3],
      ['rent', 'kira; kiralamak', 'The rent goes up every year.', 4, 5],
      ['habit', 'alışkanlık', 'Reading before bed is a good habit.', 5, 10],
    ],
  },
  {
    name: 'İngilizce: Okul ve İş',
    color: 'sky',
    rows: [
      ['deadline', 'son teslim tarihi', 'The deadline for the project is Friday.', 1, 0],
      ['improve', 'geliştirmek, iyileştirmek', 'I want to improve my speaking skills.', 1, 0],
      ['avoid', 'kaçınmak, uzak durmak', 'Try to avoid making the same mistake twice.', 1, 0],
      ['opportunity', 'fırsat', 'This internship is a great opportunity.', 3, 0],
      ['require', 'gerektirmek', 'This job requires good English.', 1, 1],
      ['achieve', 'başarmak, elde etmek', 'She achieved her goal of running 10 km.', 2, 1],
      ['reliable', 'güvenilir', 'We need a reliable internet connection.', 1, 1],
      ['responsible', 'sorumlu', 'Who is responsible for this report?', 2, 2],
      ['confident', 'kendinden emin', 'I feel more confident after practising.', 2, 2],
      ['suggest', 'önermek', 'Can you suggest a good book for beginners?', 4, 3],
      ['experience', 'deneyim, tecrübe', 'Do you have any experience with React?', 3, 4],
      ['effort', 'çaba, emek', 'Learning a language takes time and effort.', 4, 6],
    ],
  },
  {
    name: 'İngilizce: Phrasal Verbs',
    color: 'violet',
    rows: [
      ['give up', 'vazgeçmek, bırakmak', "Don't give up, you're almost there!", 1, 0],
      ['figure out', 'çözmek, anlamak', "I can't figure out how this app works.", 1, 0],
      ['run out of', '(bir şey) bitmek, tükenmek', "We've run out of milk again.", 1, 0],
      ['put off', 'ertelemek', 'Stop putting off your homework.', 1, 0],
      ['look forward to', 'dört gözle beklemek', "I'm looking forward to the weekend.", 2, 1],
      ['get along with', 'iyi geçinmek', 'I get along well with my roommate.', 2, 1],
      ['turn down', 'reddetmek; (sesi) kısmak', 'He turned down the job offer.', 3, 2],
      ['come up with', '(fikir) bulmak, ortaya atmak', 'She came up with a brilliant idea.', 3, 2],
      ['find out', 'öğrenmek, ortaya çıkarmak', 'I found out the truth yesterday.', 4, 4],
      ['take care of', 'ilgilenmek, bakmak', 'Who will take care of your cat?', 5, 8],
    ],
  },
]

const sameText = (a, b) => a.trim().toLocaleLowerCase('tr') === b.trim().toLocaleLowerCase('tr')

function rowToCard([word, meaning, example, box, inDays], deckId, today, now) {
  return {
    id: createId('c'),
    deckId,
    word,
    meaning,
    example,
    box,
    nextReview: addDays(today, inDays),
    correct: box - 1,
    wrong: 0,
    lastReviewed: null,
    createdAt: now,
  }
}

/** Tüm örnek destelerle sıfırdan bir veri oluşturur (ilk açılışta kullanılır). */
export function createSampleState(settings = DEFAULT_SETTINGS) {
  return mergeSampleCards({ decks: [], cards: [], activity: {}, settings: { ...settings } }).state
}

/**
 * Örnek kelimeleri mevcut verilere ekler; hiçbir kartı silmez.
 * Aynı adlı deste varsa onu kullanır, destede zaten olan kelimeleri atlar.
 * Döndürür: { state, added } (added = eklenen kart sayısı)
 */
export function mergeSampleCards(state) {
  const today = todayKey()
  const now = new Date().toISOString()
  const decks = [...state.decks]
  const newCards = []

  for (const sample of SAMPLE_DECKS) {
    let deck = decks.find((d) => sameText(d.name, sample.name))
    if (!deck) {
      deck = { id: createId('d'), name: sample.name, color: sample.color, createdAt: now }
      decks.push(deck)
    }
    const existing = state.cards.filter((c) => c.deckId === deck.id)
    for (const row of sample.rows) {
      if (!existing.some((c) => sameText(c.word, row[0]))) {
        newCards.push(rowToCard(row, deck.id, today, now))
      }
    }
  }

  return { state: { ...state, decks, cards: [...state.cards, ...newCards] }, added: newCards.length }
}
