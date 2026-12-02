import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './components/pages/Home'
import ApoyoModal from './components/common/ApoyoModal'
import LikeButton from './components/common/LikeButton'
import './App.css'

const Members = lazy(() => import('./components/pages/Members'))
const Careers = lazy(() => import('./components/pages/Careers'))
const Documents = lazy(() => import('./components/pages/Documents'))
const Suggestions = lazy(() => import('./components/pages/Suggestions'))
const Admin = lazy(() => import('./components/pages/Admin'))
const Activities = lazy(() => import('./components/pages/Activities'))

function App() {
  return (
    <div className="app">
      {/* Overlay global a pantalla completa para la campaña de apoyo solidario */}
      <ApoyoModal />

      <Navbar />
      <main className="main-content">
        <Suspense fallback={<p role="status">Cargando página…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/members" element={<Members />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/suggestions" element={<Suggestions />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/activities" element={<Activities key="activities" />} />
          <Route path="/comunicados" element={<Activities key="comunicados" announcements />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />

      {/* Botón flotante interactivo "Me encanta la página" con contador persistente */}
      <LikeButton />
    </div>
  )
}

export default App
