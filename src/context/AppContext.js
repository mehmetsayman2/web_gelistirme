import { createContext, useContext } from 'react'

export const AppContext = createContext(null)

/** Bileşenlerden uygulama verisine ve dispatch fonksiyonuna erişim sağlar. */
export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp, AppProvider içinde kullanılmalı.')
  return value
}
