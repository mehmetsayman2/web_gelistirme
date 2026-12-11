import { useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import { cls } from '../lib/ui.js'

/**
 * Yerleşik <dialog> elemanını kullanan modal.
 * Esc tuşu, odak hapsi ve arka plan erişilebilirliği tarayıcı tarafından sağlanır.
 */
export default function Modal({ open, title, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) {
      dialog.showModal()
      // showModal odağı ilk butona (Kapat) verir; formun ilk alanına taşıyoruz
      dialog.querySelector('input:not([type=hidden]):not(.sr-only), textarea, select')?.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-stone-200 bg-white p-0 text-stone-900 shadow-2xl backdrop:bg-stone-950/50 backdrop:backdrop-blur-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
    >
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-stone-800">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <button type="button" onClick={onClose} className={cls.btnIcon} aria-label="Kapat">
          <Icon name="x" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}
