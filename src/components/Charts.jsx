import { BOXES, BOX_INTERVALS, BOX_LABELS } from '../lib/leitner.js'
import { lastNDays, todayKey, weekdayShort } from '../lib/dates.js'
import { BOX_STYLES } from '../lib/ui.js'

/** 5 kutudaki kart dağılımı */
export function BoxChart({ cards }) {
  const counts = BOXES.map((box) => cards.filter((c) => c.box === box).length)
  const max = Math.max(...counts, 1)

  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {BOXES.map((box, i) => (
        <div key={box} className="flex flex-col items-center gap-2">
          <span className="text-sm font-semibold tabular-nums">{counts[i]}</span>
          <div className="flex h-32 w-full items-end overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
            <div
              className={`w-full rounded-xl transition-[height] duration-500 ${BOX_STYLES[box].bar}`}
              style={{ height: `${(counts[i] / max) * 100}%` }}
              title={`Kutu ${box}: ${counts[i]} kart`}
            />
          </div>
          <div className="text-center leading-tight">
            <div className="text-xs font-medium">Kutu {box}</div>
            <div className="hidden text-[11px] text-stone-500 sm:block dark:text-stone-400">{BOX_LABELS[box]}</div>
            <div className="text-[11px] text-stone-400 dark:text-stone-500">
              {BOX_INTERVALS[box] === 1 ? 'her gün' : `${BOX_INTERVALS[box]} günde`}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Son 7 günde yapılan tekrar sayısı (doğru / toplam) */
export function ActivityChart({ activity }) {
  const today = todayKey()
  const days = lastNDays(7, today).map((key) => ({ key, ...(activity[key] ?? { reviewed: 0, correct: 0 }) }))
  const max = Math.max(...days.map((d) => d.reviewed), 1)

  return (
    <div>
      <div className="flex h-36 items-end gap-2 sm:gap-3">
        {days.map((d) => (
          <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-xs tabular-nums text-stone-500 dark:text-stone-400">{d.reviewed || ''}</span>
            <div
              className="flex w-full flex-col justify-end overflow-hidden rounded-lg bg-stone-200 dark:bg-stone-700"
              style={{ height: `${Math.max((d.reviewed / max) * 100, 4)}%` }}
              title={`${d.key}: ${d.reviewed} tekrar, ${d.correct} doğru`}
            >
              <div className="w-full bg-amber-400" style={{ height: d.reviewed ? `${(d.correct / d.reviewed) * 100}%` : 0 }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {days.map((d) => (
          <span
            key={d.key}
            className={`flex-1 text-center text-xs ${d.key === today ? 'font-semibold text-stone-900 dark:text-stone-100' : 'text-stone-500 dark:text-stone-400'}`}
          >
            {d.key === today ? 'Bugün' : weekdayShort(d.key)}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-4 text-xs text-stone-500 dark:text-stone-400">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-amber-400" /> Doğru</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-stone-200 dark:bg-stone-700" /> Yanlış</span>
      </div>
    </div>
  )
}
