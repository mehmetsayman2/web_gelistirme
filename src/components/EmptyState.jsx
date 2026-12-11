import Icon from './Icon.jsx'

export default function EmptyState({ icon = 'cards', title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center dark:border-stone-700">
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300">
        <Icon name={icon} className="size-6" />
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
