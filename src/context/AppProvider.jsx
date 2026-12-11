import { useEffect, useMemo, useReducer } from 'react'
import { AppContext } from './AppContext.js'
import { appReducer } from './appReducer.js'
import { loadState, saveState } from '../lib/storage.js'
import { createSampleState } from '../lib/seed.js'

// İlk açılışta kayıt yoksa örnek veriyle başla
function init() {
  return loadState() ?? createSampleState()
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, init)

  // Her değişiklikte LocalStorage'a kaydet
  useEffect(() => {
    saveState(state)
  }, [state])

  // Temayı <html> etiketine uygula
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark')
  }, [state.settings.theme])

  const deckMap = useMemo(() => new Map(state.decks.map((d) => [d.id, d])), [state.decks])

  const value = useMemo(() => ({ state, dispatch, deckMap }), [state, deckMap])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
