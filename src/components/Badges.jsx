import { BOX_LABELS } from '../lib/leitner.js'
import { BOX_STYLES, DECK_COLORS } from '../lib/ui.js'

export function DeckBadge({ deck }) {
  if (!deck) return null
  const color = DECK_COLORS[deck.color] ?? DECK_COLORS.amber
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${color.badge}`}>
      <span className={`size-1.5 rounded-full ${color.dot}`} />
      {deck.name}
    </span>
  )
}

export function BoxBadge({ box }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${BOX_STYLES[box].pill}`}>
      Kutu {box} · {BOX_LABELS[box]}
    </span>
  )
}
