import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import ThreeBackground from './components/ThreeBackground'
import Hero from './pages/Hero'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import PDFKnowledge from './pages/PDFKnowledge'
import Visualizations from './pages/Visualizations'
import About from './pages/About'

export default function App() {
  const location = useLocation()

  return (
    <div className="app-layout">
      <ThreeBackground />
      <Navbar />
      <main className="main-content">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Hero />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/pdf" element={<PDFKnowledge />} />
            <Route path="/visualizations" element={<Visualizations />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  )
}
