import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Bar, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import {
  Upload, Send, Database, Code2, Table, Download,
  ChevronDown, ChevronUp, Sparkles, AlertCircle,
} from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import './Analytics.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler)

const API = 'http://localhost:8000'

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { family: 'Inter' } } },
    tooltip: {
      backgroundColor: 'rgba(15,15,35,0.95)',
      titleColor: '#a78bfa',
      bodyColor: '#e2e8f0',
      borderColor: 'rgba(139,92,246,0.4)',
      borderWidth: 1,
    },
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(255,255,255,0.04)' } },
  },
}

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <span className="typing-dot" style={{ animationDelay: '0ms' }} />
      <span className="typing-dot" style={{ animationDelay: '160ms' }} />
      <span className="typing-dot" style={{ animationDelay: '320ms' }} />
    </div>
  )
}

export default function Analytics() {
  const [session, setSession] = useState(null)
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showSQL, setShowSQL] = useState({})
  const chatEndRef = useRef(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await axios.post(`${API}/upload`, formData)
      setSession(res.data)
      setMessages([{
        role: 'assistant',
        content: `✅ **${res.data.filename}** loaded! ${res.data.rows} rows × ${res.data.columns.length} columns.\n\nColumns: ${res.data.columns.join(', ')}\n\nTry asking: *"Top 5 products by profit"* or *"Total sales by region"*`,
        type: 'system',
      }])
      toast.success(`Dataset loaded: ${res.data.rows} rows`)
    } catch (e) {
      toast.error('Upload failed: ' + (e.response?.data?.detail || e.message))
    } finally {
      setUploading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.xls', '.xlsx'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
    multiple: false,
  })

  const sendQuestion = async () => {
    if (!question.trim() || !session) return
    const q = question.trim()
    setQuestion('')
    setMessages(prev => [...prev, { role: 'user', content: q }])
    setLoading(true)

    try {
      const fd = new FormData()
      fd.append('question', q)
      fd.append('session_id', session.session_id)
      const res = await axios.post(`${API}/query`, fd)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.insight || 'Query completed.',
        sql: res.data.sql,
        rows: res.data.rows,
        columns: res.data.columns,
        chart: res.data.chart_data,
        type: 'result',
        id: Date.now(),
      }])
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ ' + (e.response?.data?.detail || e.message),
        type: 'error',
      }])
    } finally {
      setLoading(false)
    }
  }

  const buildChartData = (chart) => {
    const isLine = chart.type === 'line'
    return {
      labels: chart.labels,
      datasets: [{
        label: chart.y_label,
        data: chart.values,
        backgroundColor: isLine ? 'rgba(139,92,246,0.15)' : [
          'rgba(139,92,246,0.8)', 'rgba(6,182,212,0.8)', 'rgba(236,72,153,0.8)',
          'rgba(245,158,11,0.8)', 'rgba(16,185,129,0.8)',
        ],
        borderColor: isLine ? '#8b5cf6' : 'transparent',
        borderWidth: isLine ? 2 : 0,
        borderRadius: isLine ? 0 : 6,
        fill: isLine,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointRadius: isLine ? 4 : 0,
      }],
    }
  }

  const downloadCSV = (rows, columns) => {
    const headers = columns.join(',')
    const csv = [headers, ...rows.map(r => columns.map(c => r[c]).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'analysis_results.csv'; a.click()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="analytics-page"
    >
      <div className="page-container">
        <div className="page-header">
          <h1>Data Analytics</h1>
          <p>Upload your dataset and ask questions in plain English</p>
        </div>

        <div className="analytics-layout">
          {/* Left: Upload + Info */}
          <div className="analytics-sidebar">
            {/* Drop Zone */}
            <div
              {...getRootProps()}
              className={`dropzone ${isDragActive ? 'dropzone-active' : ''} ${uploading ? 'dropzone-uploading' : ''}`}
            >
              <input {...getInputProps()} />
              <div className="dropzone-icon">
                {uploading ? <div className="spinner" /> : <Upload size={28} />}
              </div>
              <div className="dropzone-title">
                {isDragActive ? 'Drop it!' : uploading ? 'Processing...' : 'Upload Dataset'}
              </div>
              <div className="dropzone-sub">CSV or Excel · Drag & drop or click</div>
            </div>

            {/* Session Info */}
            {session && (
              <motion.div
                className="session-info"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="session-header">
                  <Database size={16} />
                  <span>{session.filename}</span>
                </div>
                <div className="session-stats">
                  <div className="session-stat">
                    <span className="stat-num">{session.rows.toLocaleString()}</span>
                    <span className="stat-lb">Rows</span>
                  </div>
                  <div className="session-stat">
                    <span className="stat-num">{session.columns.length}</span>
                    <span className="stat-lb">Columns</span>
                  </div>
                </div>
                <div className="tag-list">
                  {session.columns.slice(0, 6).map(c => (
                    <span key={c} className="tag">{c}</span>
                  ))}
                  {session.columns.length > 6 && (
                    <span className="tag">+{session.columns.length - 6}</span>
                  )}
                </div>

                {/* Auto Insights */}
                {session.insights?.length > 0 && (
                  <div className="auto-insights">
                    <div className="insights-title"><Sparkles size={14} /> Quick Stats</div>
                    {session.insights.map(ins => (
                      <div key={ins.column} className="insight-row">
                        <span className="insight-col">{ins.column}</span>
                        <span className="insight-val">avg {ins.mean}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Example Queries */}
            <div className="example-queries">
              <div className="examples-title">Example Questions</div>
              {['Top 5 products by profit', 'Total sales by region', 'Revenue trend by year', 'Best performing category'].map(q => (
                <button
                  key={q}
                  className="example-btn"
                  onClick={() => { setQuestion(q); }}
                  disabled={!session}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Chat */}
          <div className="chat-panel">
            <div className="chat-messages">
              {messages.length === 0 && (
                <div className="chat-empty">
                  <Sparkles size={40} className="empty-icon" />
                  <p>Upload a dataset to start analyzing</p>
                </div>
              )}

              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    className={`chat-msg chat-msg-${msg.role}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {msg.role === 'user' ? (
                      <div className="user-bubble">{msg.content}</div>
                    ) : (
                      <div className="assistant-bubble">
                        <div className="assistant-content">
                          {msg.type === 'error' && <AlertCircle size={16} style={{ color: 'var(--pink)', marginRight: 8 }} />}
                          <p>{msg.content}</p>
                        </div>

                        {/* SQL Block */}
                        {msg.sql && (
                          <div className="result-section">
                            <button
                              className="collapse-btn"
                              onClick={() => setShowSQL(prev => ({ ...prev, [msg.id]: !prev[msg.id] }))}
                            >
                              <Code2 size={14} />
                              Generated SQL
                              {showSQL[msg.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                            {showSQL[msg.id] && (
                              <pre className="code-block">{msg.sql}</pre>
                            )}
                          </div>
                        )}

                        {/* Result Table */}
                        {msg.rows?.length > 0 && (
                          <div className="result-section">
                            <div className="result-header">
                              <Table size={14} />
                              <span>{msg.rows.length} rows returned</span>
                              <button className="download-btn" onClick={() => downloadCSV(msg.rows, msg.columns)}>
                                <Download size={13} /> Export CSV
                              </button>
                            </div>
                            <div className="table-scroll">
                              <table className="result-table">
                                <thead>
                                  <tr>{msg.columns.map(c => <th key={c}>{c}</th>)}</tr>
                                </thead>
                                <tbody>
                                  {msg.rows.map((row, ri) => (
                                    <tr key={ri}>
                                      {msg.columns.map(c => <td key={c}>{String(row[c] ?? '')}</td>)}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Chart */}
                        {msg.chart && (
                          <div className="chart-container">
                            {msg.chart.type === 'line' ? (
                              <Line data={buildChartData(msg.chart)} options={chartOptions} />
                            ) : (
                              <Bar data={buildChartData(msg.chart)} options={chartOptions} />
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}

                {loading && (
                  <motion.div
                    className="chat-msg chat-msg-assistant"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="assistant-bubble">
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="chat-input-wrap">
              <input
                type="text"
                className="chat-input"
                placeholder={session ? 'Ask about your data...' : 'Upload a dataset first'}
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendQuestion()}
                disabled={!session || loading}
              />
              <button
                className="send-btn"
                onClick={sendQuestion}
                disabled={!session || loading || !question.trim()}
              >
                {loading ? <div className="spinner" /> : <Send size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
