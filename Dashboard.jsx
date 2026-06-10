import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Database, MessageSquare, Lightbulb, TrendingUp, Activity, Clock } from 'lucide-react'
import axios from 'axios'
import './Dashboard.css'

const API = 'http://localhost:8000'

function AnimatedCounter({ target, duration = 1500 }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (target === 0) return
    const step = target / (duration / 16)
    let current = 0
    const timer = setInterval(() => {
      current += step
      if (current >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(current))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])

  return <span>{count}</span>
}

export default function Dashboard() {
  const [stats, setStats] = useState({ total_queries: 0, files_analyzed: 0, insights_generated: 0 })
  const [health, setHealth] = useState(null)

  useEffect(() => {
    axios.get(`${API}/health`).then(r => {
      setStats(r.data.stats || {})
      setHealth('online')
    }).catch(() => setHealth('offline'))
  }, [])

  const kpiCards = [
    {
      title: 'Total Queries',
      value: stats.total_queries,
      icon: MessageSquare,
      color: 'var(--purple)',
      glow: 'rgba(139,92,246,0.3)',
      change: '+12% today',
    },
    {
      title: 'Files Analyzed',
      value: stats.files_analyzed,
      icon: Database,
      color: 'var(--cyan)',
      glow: 'rgba(6,182,212,0.3)',
      change: 'CSV & PDFs',
    },
    {
      title: 'Insights Generated',
      value: stats.insights_generated,
      icon: Lightbulb,
      color: 'var(--amber)',
      glow: 'rgba(245,158,11,0.3)',
      change: 'Auto analysis',
    },
    {
      title: 'AI Model Status',
      value: health === 'online' ? '✓ Online' : '✗ Offline',
      icon: Activity,
      color: health === 'online' ? 'var(--green)' : 'var(--pink)',
      glow: health === 'online' ? 'rgba(16,185,129,0.3)' : 'rgba(236,72,153,0.3)',
      change: 'Ollama phi3:mini',
      isText: true,
    },
  ]

  const quickActions = [
    { label: 'Upload Dataset', desc: 'Analyze CSV or Excel files with AI', href: '/analytics', color: 'var(--purple)' },
    { label: 'PDF Q&A', desc: 'Upload PDFs and ask questions', href: '/pdf', color: 'var(--cyan)' },
    { label: 'View Charts', desc: 'Interactive visualization gallery', href: '/visualizations', color: 'var(--pink)' },
    { label: 'Learn How', desc: 'Architecture and tech stack', href: '/about', color: 'var(--amber)' },
  ]

  const pipeline = [
    { step: '01', title: 'Upload Data', desc: 'CSV, Excel, or PDF', icon: Database },
    { step: '02', title: 'Ask Question', desc: 'Plain English query', icon: MessageSquare },
    { step: '03', title: 'AI Processes', desc: 'NL → SQL via Ollama', icon: Activity },
    { step: '04', title: 'Get Insights', desc: 'Results + Charts', icon: TrendingUp },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="dashboard-page"
    >
      <div className="page-container">
        {/* Header */}
        <motion.div className="page-header" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="header-meta">
            <Clock size={14} />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <h1>Analytics Dashboard</h1>
          <p>Your AI-powered business intelligence command center</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          {kpiCards.map((card, i) => (
            <motion.div
              key={card.title}
              className="kpi-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 120 }}
              style={{ '--card-color': card.color, '--card-glow': card.glow }}
            >
              <div className="kpi-icon">
                <card.icon size={20} />
              </div>
              <div className="kpi-value">
                {card.isText ? card.value : <AnimatedCounter target={card.value} />}
              </div>
              <div className="kpi-title">{card.title}</div>
              <div className="kpi-change">{card.change}</div>
            </motion.div>
          ))}
        </div>

        {/* Pipeline */}
        <motion.div
          className="pipeline-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="section-title">How It Works</h2>
          <div className="pipeline">
            {pipeline.map((step, i) => (
              <motion.div
                key={step.step}
                className="pipeline-step"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
              >
                <div className="pipeline-number">{step.step}</div>
                <div className="pipeline-icon">
                  <step.icon size={22} />
                </div>
                <div className="pipeline-title">{step.title}</div>
                <div className="pipeline-desc">{step.desc}</div>
                {i < pipeline.length - 1 && <div className="pipeline-arrow">→</div>}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="section-title">Quick Actions</h2>
          <div className="actions-grid">
            {quickActions.map((action, i) => (
              <motion.a
                key={action.label}
                href={action.href}
                className="action-card"
                style={{ '--accent': action.color }}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <div className="action-title">{action.label}</div>
                <div className="action-desc">{action.desc}</div>
                <div className="action-arrow">→</div>
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
