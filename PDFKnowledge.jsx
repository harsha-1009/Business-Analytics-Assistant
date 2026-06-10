import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Send, FileText, CheckCircle, AlertCircle, BookOpen } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import './PDFKnowledge.css'

const API = 'http://localhost:8000'

function TypingIndicator() {
  return (
    <div className="typing-indicator">
      <span className="typing-dot" style={{ animationDelay: '0ms' }} />
      <span className="typing-dot" style={{ animationDelay: '160ms' }} />
      <span className="typing-dot" style={{ animationDelay: '320ms' }} />
    </div>
  )
}

export default function PDFKnowledge() {
  const [session, setSession] = useState(null)
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadStage, setUploadStage] = useState(null)
  const chatEndRef = useRef(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    setUploading(true)
    setUploadStage('reading')

    const stages = ['reading', 'chunking', 'embedding', 'storing']
    let si = 0
    const stageInterval = setInterval(() => {
      si = (si + 1) % stages.length
      setUploadStage(stages[si])
    }, 800)

    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await axios.post(`${API}/upload-pdf`, formData, { timeout: 120000 })
      clearInterval(stageInterval)
      setSession(res.data)
      setUploadStage('ready')
      setMessages([{
        role: 'assistant',
        content: `📄 **${res.data.filename}** is ready!\n${res.data.pages} pages · ${res.data.chunks} chunks indexed\n\nAsk me anything about this document!`,
      }])
      toast.success('PDF knowledge base ready!')
    } catch (e) {
      clearInterval(stageInterval)
      setUploadStage('error')
      toast.error('Upload failed: ' + (e.response?.data?.detail || e.message))
    } finally {
      setUploading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: uploading,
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
      const res = await axios.post(`${API}/ask-pdf`, fd, { timeout: 120000 })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.answer }])
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ ' + (e.response?.data?.detail || e.message),
        isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }

  const stageLabels = {
    reading: '📖 Reading PDF...',
    chunking: '✂️ Chunking text...',
    embedding: '🧠 Generating embeddings...',
    storing: '💾 Storing in vector DB...',
    ready: '✅ Knowledge base ready!',
    error: '❌ Processing failed',
  }

  const exampleQuestions = [
    'Summarize the key points',
    'What are the main findings?',
    'Which region has the highest growth?',
    'What recommendations are made?',
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="pdf-page"
    >
      <div className="page-container">
        <div className="page-header">
          <h1>PDF Knowledge Base</h1>
          <p>Upload PDFs and ask questions using AI-powered RAG</p>
        </div>

        <div className="pdf-layout">
          {/* Left */}
          <div className="pdf-sidebar">
            {/* Drop Zone */}
            <div
              {...getRootProps()}
              className={`pdf-dropzone ${isDragActive ? 'dropzone-active' : ''} ${uploading ? 'dropzone-uploading' : ''} ${session ? 'dropzone-success' : ''}`}
            >
              <input {...getInputProps()} />
              <div className="pdf-dropzone-icon">
                {session ? <CheckCircle size={32} /> : uploading ? <div className="spinner" style={{ width: 32, height: 32 }} /> : <FileText size={32} />}
              </div>
              <div className="pdf-dropzone-title">
                {session ? session.filename : isDragActive ? 'Drop PDF!' : uploading ? stageLabels[uploadStage] : 'Upload PDF'}
              </div>
              {!session && !uploading && (
                <div className="pdf-dropzone-sub">Drag & drop or click · PDF only</div>
              )}
              {session && (
                <div className="pdf-dropzone-sub">{session.pages} pages · {session.chunks} chunks</div>
              )}
            </div>

            {/* Processing stages visual */}
            {uploading && (
              <div className="stages-list">
                {['reading', 'chunking', 'embedding', 'storing'].map(stage => (
                  <div key={stage} className={`stage-item ${uploadStage === stage ? 'active' : ''}`}>
                    <div className="stage-dot" />
                    <span>{stageLabels[stage]}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Session Info */}
            {session && (
              <motion.div
                className="pdf-info"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <BookOpen size={14} />
                <span>RAG is active — answers sourced from your document</span>
              </motion.div>
            )}

            {/* Example Questions */}
            <div className="example-queries">
              <div className="examples-title">Example Questions</div>
              {exampleQuestions.map(q => (
                <button
                  key={q}
                  className="example-btn"
                  onClick={() => setQuestion(q)}
                  disabled={!session}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* How RAG works */}
            <div className="rag-explainer">
              <div className="rag-title">How RAG Works</div>
              <div className="rag-steps">
                {['PDF → text extraction', 'Text → 500-char chunks', 'Chunks → embeddings', 'Query → semantic search', 'Context → LLM answer'].map((s, i) => (
                  <div key={i} className="rag-step">
                    <span className="rag-num">{i + 1}</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Chat */}
          <div className="chat-panel">
            <div className="chat-messages">
              {messages.length === 0 && (
                <div className="chat-empty">
                  <FileText size={40} className="empty-icon" style={{ color: 'rgba(6,182,212,0.3)' }} />
                  <p>Upload a PDF to start asking questions</p>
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
                      <div className="pdf-assistant-bubble">
                        {msg.isError && <AlertCircle size={16} style={{ color: 'var(--pink)', flexShrink: 0 }} />}
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{msg.content}</p>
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
                    <div className="pdf-assistant-bubble">
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-wrap">
              <input
                type="text"
                className="chat-input"
                placeholder={session ? 'Ask about the PDF...' : 'Upload a PDF first'}
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendQuestion()}
                disabled={!session || loading}
              />
              <button
                className="send-btn send-btn-cyan"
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
