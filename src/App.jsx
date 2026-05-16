import { useState, useCallback } from 'react'

function App() {
  const [prompt, setPrompt] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [charCount, setCharCount] = useState(0)

  const callOpenRouter = useCallback(async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setError('')
    setResponse('')
    try {
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.href,
          'X-Title': 'Gemini API Demo'
        },
        body: JSON.stringify({
          model: 'google/gemini-2.0-flash-001',
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error?.message || `HTTP error ${res.status}`)
      }

      const data = await res.json()
      const text = data.choices?.[0]?.message?.content
      if (!text) throw new Error('No response received from the model.')
      setResponse(text)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [prompt])

  const handlePromptChange = (e) => {
    const val = e.target.value
    if (val.length <= 2000) {
      setPrompt(val)
      setCharCount(val.length)
    }
  }

  const handleClear = () => {
    setPrompt('')
    setResponse('')
    setError('')
    setCharCount(0)
  }

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      callOpenRouter()
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Gemini API Demo</h1>
        <span className="model-badge">gemini-2.0-flash · via OpenRouter</span>
      </header>

      <main className="main">
        <div className="input-section">
          <textarea
            id="prompt-input"
            className="prompt-textarea"
            value={prompt}
            onChange={handlePromptChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask Gemini anything... (Ctrl+Enter to send)"
            disabled={loading}
          />
          <div className="char-count">{charCount} / 2000</div>
        </div>

        <div className="button-row">
          <button
            id="send-btn"
            className="send-btn"
            onClick={callOpenRouter}
            disabled={loading || !prompt.trim()}
          >
            {loading ? 'Sending…' : 'Send →'}
          </button>
          <button
            id="clear-btn"
            className="clear-btn"
            onClick={handleClear}
            disabled={loading}
          >
            Clear
          </button>
        </div>

        {loading && (
          <div className="loading-box">
            <div className="spinner" />
            <span>Gemini is thinking…</span>
          </div>
        )}

        {error && !loading && (
          <div className="error-box" role="alert">
            <span className="error-icon">✕</span>
            <span>{error}</span>
          </div>
        )}

        {response && !loading && (
          <div className="response-section">
            <div className="response-label">Response</div>
            <div className="response-box">{response}</div>
          </div>
        )}
      </main>

      <footer className="footer">
        dramsve.tech · Powered by OpenRouter · For demo purposes only
      </footer>
    </div>
  )
}

export default App
