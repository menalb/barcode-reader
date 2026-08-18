import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { NavBar } from './components/NavBar'
import { SearchPage } from './features/search/SearchPage'

const AddBookPage = lazy(() => import('./features/add-book/AddBookPage').then((m) => ({ default: m.AddBookPage })))
const BookPage = lazy(() => import('./features/book/BookPage').then((m) => ({ default: m.BookPage })))

function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/add" element={<Suspense fallback={null}><AddBookPage /></Suspense>} />
        <Route path="/books/:id" element={<Suspense fallback={null}><BookPage /></Suspense>} />
      </Routes>
    </>
  )
}

export default App
