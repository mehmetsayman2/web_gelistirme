import { BrowserRouter, Route, Routes } from 'react-router'
import { AppProvider } from './context/AppProvider.jsx'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Review from './pages/Review.jsx'
import Cards from './pages/Cards.jsx'
import Decks from './pages/Decks.jsx'
import Settings from './pages/Settings.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="tekrar" element={<Review />} />
            <Route path="kartlar" element={<Cards />} />
            <Route path="desteler" element={<Decks />} />
            <Route path="ayarlar" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
