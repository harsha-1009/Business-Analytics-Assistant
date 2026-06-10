import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { BarChart3, FileText, Zap, ArrowRight, Activity } from 'lucide-react'
import './Hero.css'

const PHRASES = [
  'Ask anything about your data.',
  'Natural language → SQL instantly.',
  'Upload PDFs, get smart answers.',
  'AI analytics, zero complexity.',
]

export default function Hero() {
  const navigate = useNavigate()
  const [phraseIdx, setPhraseIdx] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const timerRef = useRef(null)

  // Typewriter effect
  useEffect(() => {
    const currentPhrase = PHRASES[phraseIdx]
    const speed = isDeleting ? 40 : 80

    timerRef.current = setTimeout(() => {
      if (!isDeleting && displayed.length < currentPhrase.length) {
        setDisplayed(currentPhrase.slice(0, displayed.length + 1))
      } else if (!isDeleting && displayed.length === currentPhrase.length) {
        setTimeout(() => setIsDeleting(true), 1800)
      } else if (isDeleting && displayed.length > 0) {
        setDisplayed(displayed.slice(0, -1))
      } else if (isDeleting && displayed.length === 0) {
        setIsDeleting(false)
        setPhraseIdx((i) => (i + 1) % PHRASES.length)
      }
    }, speed)

    return () => clearTimeout(timerRef.current)
  }, [displayed, isDeleting, phraseIdx])

  const features = [
    { icon: BarChart3, label: 'NL → SQL Analytics', color: 'var(--purple)', desc: 'Ask questions in plain English' },
    { icon: FileText, label: 'PDF Knowledge Base', color: 'var(--cyan)', desc: 'Q&A from your documents' },
    { icon: Activity, label: 'Live Visualizations', color: 'var(--pink)', desc: 'Interactive Chart.js charts' },
    { icon: Zap, label: 'Instant Insights', color: 'var(--amber)', desc: 'Auto-generated data stories' },
  ]

  return (
    <div className="hero-page">
      {/* Gradient overlay */}
      <div className="hero-gradient" />

      <div className="hero-content">
        {/* Badge */}
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="badge-dot" />
          <span>Powered by Ollama · DuckDB · ChromaDB</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
        >
          GenAI Business
          <br />
          <span className="gradient-text">Analytics Assistant</span>
        </motion.h1>

        {/* Typewriter */}
        <motion.div
          className="typewriter-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="typewriter-text">{displayed}</span>
          <span className="typewriter-cursor">|</span>
        </motion.div>

        <motion.p
          className="hero-desc"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Upload your datasets or PDFs and interact with them using natural language.
          AI generates SQL, executes queries, and visualizes results in real time.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <button className="btn-primary hero-btn" onClick={() => navigate('/analytics')}>
            <BarChart3 size={18} />
            Start Analyzing
            <ArrowRight size={16} />
          </button>
          <button className="btn-secondary hero-btn" onClick={() => navigate('/pdf')}>
            <FileText size={18} />
            Try PDF Q&A
          </button>
        </motion.div>

        {/* Feature Cards */}
        <div className="hero-features">
          {features.map((f, i) => (
            <motion.div
              key={f.label}
              className="feature-card"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1, type: 'spring', stiffness: 100 }}
              whileHover={{ y: -6, scale: 1.02 }}
            >
              <div className="feature-icon" style={{ '--accent': f.color }}>
                <f.icon size={22} />
              </div>
              <div>
                <div className="feature-label">{f.label}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          className="hero-stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          {[
            ['NL → SQL', 'Query Engine'],
            ['RAG', 'PDF Q&A'],
            ['Real-time', 'Charts'],
            ['100%', 'Local & Private'],
          ].map(([val, label]) => (
            <div key={label} className="stat-item">
              <span className="stat-val gradient-text">{val}</span>
              <span className="stat-label">{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
