import { motion } from 'framer-motion'
import {
  Brain, Database, Zap, FileText, Server, Code2,
  CheckCircle, ArrowRight, Globe, Lock, Cpu
} from 'lucide-react'
import './About.css'

const techStack = [
  { name: 'React + Vite', desc: 'Lightning-fast frontend', icon: Code2, color: 'var(--cyan)' },
  { name: 'FastAPI', desc: 'Python REST backend', icon: Server, color: 'var(--green)' },
  { name: 'Ollama phi3:mini', desc: 'Local LLM inference', icon: Brain, color: 'var(--purple)' },
  { name: 'DuckDB', desc: 'In-process SQL analytics', icon: Database, color: 'var(--amber)' },
  { name: 'ChromaDB', desc: 'Vector embeddings store', icon: Zap, color: 'var(--pink)' },
  { name: 'SentenceTransformers', desc: 'Semantic embeddings', icon: Cpu, color: 'var(--cyan)' },
  { name: 'Three.js', desc: '3D particle animations', icon: Globe, color: 'var(--purple-light)' },
  { name: 'Privacy-first', desc: '100% local & offline', icon: Lock, color: 'var(--green)' },
]

const features = [
  'Natural Language → SQL generation',
  'DuckDB query execution (CSV/Excel)',
  'PDF text extraction & chunking',
  'Sentence Transformers embeddings',
  'ChromaDB vector semantic search',
  'Ollama LLM-powered answers',
  'Chart.js interactive visualizations',
  'Three.js 3D animated background',
  'Framer Motion page transitions',
  'Multi-page React Router app',
  'REST API with FastAPI',
  'Export query results as CSV',
]

const pipeline = [
  {
    title: 'Dataset Analytics Pipeline',
    color: 'var(--purple)',
    steps: [
      { label: 'User Question', sub: 'Plain English' },
      { label: 'FastAPI Backend', sub: 'REST endpoint' },
      { label: 'Ollama phi3:mini', sub: 'NL → SQL' },
      { label: 'DuckDB Engine', sub: 'Query execution' },
      { label: 'Results + Chart', sub: 'Chart.js render' },
    ],
  },
  {
    title: 'PDF RAG Pipeline',
    color: 'var(--cyan)',
    steps: [
      { label: 'PDF Upload', sub: 'pypdf extraction' },
      { label: 'Text Chunking', sub: '500-char chunks' },
      { label: 'Embeddings', sub: 'all-MiniLM-L6-v2' },
      { label: 'ChromaDB', sub: 'Vector store' },
      { label: 'LLM Answer', sub: 'Context-aware' },
    ],
  },
]

export default function About() {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="about-page"
    >
      <div className="page-container">
        <div className="page-header">
          <h1>About This App</h1>
          <p>Architecture, technology stack, and feature breakdown</p>
        </div>

        {/* Hero blurb */}
        <motion.div
          className="about-hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="about-hero-icon">
            <Brain size={32} />
          </div>
          <div>
            <h2>GenAI Business Analytics Assistant</h2>
            <p>
              An AI-powered analytics platform that lets you query datasets using natural language,
              extract insights from PDF documents, and visualize results — all running locally on your machine.
              Zero cloud dependency. Zero data privacy concerns.
            </p>
          </div>
        </motion.div>

        {/* Pipelines */}
        <div className="pipelines-section">
          {pipeline.map((pipe, pi) => (
            <motion.div
              key={pipe.title}
              className="pipeline-card"
              style={{ '--pipe-color': pipe.color }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + pi * 0.1 }}
            >
              <h3 className="pipeline-card-title">{pipe.title}</h3>
              <div className="pipeline-flow">
                {pipe.steps.map((step, si) => (
                  <div key={step.label} className="flow-step-wrap">
                    <div className="flow-step">
                      <div className="flow-step-label">{step.label}</div>
                      <div className="flow-step-sub">{step.sub}</div>
                    </div>
                    {si < pipe.steps.length - 1 && (
                      <ArrowRight size={16} className="flow-arrow" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="section-title">Technology Stack</h2>
          <div className="tech-grid">
            {techStack.map((tech, i) => (
              <motion.div
                key={tech.name}
                className="tech-card"
                style={{ '--accent': tech.color }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45 + i * 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
              >
                <div className="tech-icon">
                  <tech.icon size={20} />
                </div>
                <div className="tech-name">{tech.name}</div>
                <div className="tech-desc">{tech.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          className="features-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="section-title">Complete Feature List</h2>
          <div className="features-grid">
            {features.map((f, i) => (
              <motion.div
                key={f}
                className="feature-item"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.65 + i * 0.04 }}
              >
                <CheckCircle size={15} style={{ color: 'var(--green)', flexShrink: 0 }} />
                <span>{f}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
