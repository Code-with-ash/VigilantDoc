import { useState, useRef, useEffect } from "react"

const API = "http://localhost:3000"

// ─── Helper: make authenticated fetch calls ──────────────────────────────────

function authFetch(url, token, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
  })
}

// ─── Typing Dots ─────────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent/60" />
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent/60" />
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-accent/60" />
    </div>
  )
}

// ─── Auth Screen ─────────────────────────────────────────────────────────────

function AuthScreen({ onAuth }) {
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")
    setLoading(true)

    const endpoint = isLogin ? "/login" : "/signup"

    try {
      const res = await fetch(API + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Something went wrong")

      onAuth(data.token, data.username)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      {/* Ambient glow */}
      <div className="bg-blob top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className="glass-card w-full max-w-md p-8 animate-fade-in relative z-10">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 mb-4">
            <span className="text-accent text-xl">◈</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            VigilantDoc
          </h1>
          <p className="text-muted text-sm mt-1">
            Document intelligence, secured
          </p>
        </div>

        {/* Toggle */}
        <div className="flex bg-surface-200 rounded-lg p-1 mb-6">
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError("") }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
              isLogin
                ? "bg-surface-400 text-white shadow-sm"
                : "text-muted hover:text-muted-light"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError("") }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
              !isLogin
                ? "bg-surface-400 text-white shadow-sm"
                : "text-muted hover:text-muted-light"
            }`}
          >
            Sign up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted-light mb-1.5 uppercase tracking-wider">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              minLength={3}
              className="w-full bg-surface-100 border border-surface-400 rounded-lg px-4 py-2.5 text-sm text-white placeholder-surface-500 outline-none transition-all input-glow"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted-light mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              minLength={6}
              className="w-full bg-surface-100 border border-surface-400 rounded-lg px-4 py-2.5 text-sm text-white placeholder-surface-500 outline-none transition-all input-glow"
            />
          </div>

          {error && (
            <p className="text-red-400 text-xs bg-red-400/10 rounded-lg px-3 py-2 animate-fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-surface-50 py-2.5 rounded-lg font-semibold text-sm hover:shadow-glow-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="text-center text-xs text-surface-500 mt-6">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError("") }}
            className="text-accent/80 hover:text-accent transition-colors"
          >
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  )
}

// ─── Upload Screen ───────────────────────────────────────────────────────────

function UploadScreen({ token, username, onUploadDone, onLogout }) {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState("idle") // idle | uploading | error
  const [error, setError] = useState("")
  const fileRef = useRef(null)

  function handleFile(f) {
    if (!f) return
    if (f.type !== "application/pdf") {
      setError("Only PDF files are accepted.")
      setStatus("error")
      return
    }
    setFile(f)
    setError("")
    setStatus("idle")
  }

  async function upload() {
    if (!file) return
    setStatus("uploading")
    setError("")

    try {
      const form = new FormData()
      form.append("pdf", file)

      const res = await authFetch(API + "/upload", token, {
        method: "POST",
        body: form,
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Upload failed")

      onUploadDone(data.chunks)
    } catch (err) {
      setError(err.message)
      setStatus("error")
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative">
      <div className="bg-blob top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      {/* Header bar */}
      <div className="fixed top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-20">
        <div className="flex items-center gap-2">
          <span className="text-accent text-sm">◈</span>
          <span className="text-sm font-semibold text-white">VigilantDoc</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted">{username}</span>
          <button
            onClick={onLogout}
            className="text-xs text-surface-500 hover:text-red-400 transition-colors"
          >
            Log out
          </button>
        </div>
      </div>

      <div className="glass-card w-full max-w-lg p-8 animate-slide-up relative z-10">
        <h2 className="text-xl font-bold text-white mb-1">Upload Document</h2>
        <p className="text-muted text-sm mb-6">
          Drop a PDF below to start analyzing it
        </p>

        {/* Dropzone */}
        <div
          onClick={() => fileRef.current?.click()}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          className={`
            border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
            ${dragging
              ? "border-accent/50 bg-accent/5"
              : file
                ? "border-accent/30 bg-accent/5"
                : "border-surface-400 hover:border-surface-500"
            }
          `}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="animate-fade-in">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-accent/10 mb-3">
                <span className="text-accent">✓</span>
              </div>
              <p className="text-accent text-sm font-medium">{file.name}</p>
              <p className="text-surface-500 text-xs mt-1">
                {(file.size / 1024).toFixed(0)} KB — Click to change
              </p>
            </div>
          ) : (
            <div>
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface-300 mb-3">
                <span className="text-muted text-lg">↑</span>
              </div>
              <p className="text-muted-light text-sm">
                Click or drag PDF here
              </p>
              <p className="text-surface-500 text-xs mt-1">
                Supports any standard PDF
              </p>
            </div>
          )}
        </div>

        {/* Upload button */}
        <button
          onClick={upload}
          disabled={!file || status === "uploading"}
          className="w-full mt-5 bg-accent text-surface-50 py-3 rounded-xl font-semibold text-sm hover:shadow-glow transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {status === "uploading" ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-surface-50/30 border-t-surface-50 rounded-full animate-spin" />
              Processing…
            </span>
          ) : (
            "Upload & Analyze"
          )}
        </button>

        {error && (
          <p className="mt-3 text-red-400 text-xs bg-red-400/10 rounded-lg px-3 py-2 animate-fade-in">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Chat Screen ─────────────────────────────────────────────────────────────

function ChatScreen({ token, username, onReset, onLogout }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Your document is ready. What would you like to know?" },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  // Focus input when not loading
  useEffect(() => {
    if (!loading) inputRef.current?.focus()
  }, [loading])

  async function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: text }])
    setLoading(true)

    try {
      const res = await authFetch(
        API + "/query?q=" + encodeURIComponent(text),
        token
      )

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Query failed")
      }

      const data = await res.json()
      const reply = typeof data === "string"
        ? data
        : data?.content ?? data?.answer ?? JSON.stringify(data)

      setMessages((prev) => [...prev, { role: "assistant", content: reply }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠ " + err.message },
      ])
    } finally {
      setLoading(false)
    }
  }

  async function handleReset() {
    // Clear user's documents on the server, then go back to upload
    try {
      await authFetch(API + "/documents", token, { method: "DELETE" })
    } catch {
      // Silently continue — the user wants to go back regardless
    }
    onReset()
  }

  return (
    <div className="h-screen flex flex-col relative">
      <div className="bg-blob -top-40 left-1/2 -translate-x-1/2" />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-surface-300/50 relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-accent text-sm">◈</span>
          <span className="text-sm font-semibold text-white">VigilantDoc</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleReset}
            className="text-xs text-muted hover:text-accent transition-colors"
          >
            New document
          </button>
          <span className="text-surface-400">|</span>
          <span className="text-xs text-muted">{username}</span>
          <button
            onClick={onLogout}
            className="text-xs text-surface-500 hover:text-red-400 transition-colors"
          >
            Log out
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 relative z-10">
        <div className="max-w-2xl mx-auto space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`animate-slide-up ${
                msg.role === "user" ? "flex justify-end" : "flex justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-accent text-surface-50 rounded-br-md"
                    : "glass-card text-white/90 rounded-bl-md"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-fade-in">
              <div className="glass-card rounded-2xl rounded-bl-md">
                <TypingDots />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t border-surface-300/50 relative z-10">
        <form onSubmit={send} className="max-w-2xl mx-auto flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={loading ? "Thinking…" : "Ask about your document…"}
            disabled={loading}
            className="flex-1 bg-surface-200 border border-surface-400 rounded-xl px-4 py-2.5 text-sm text-white placeholder-surface-500 outline-none transition-all input-glow disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-accent text-surface-50 px-5 py-2.5 rounded-xl text-sm font-semibold hover:shadow-glow-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [token, setToken] = useState(null)
  const [username, setUsername] = useState("")
  const [screen, setScreen] = useState("auth") // auth | upload | chat

  function handleAuth(newToken, name) {
    setToken(newToken)
    setUsername(name)
    setScreen("upload")
  }

  function handleUploadDone() {
    setScreen("chat")
  }

  function handleReset() {
    setScreen("upload")
  }

  function handleLogout() {
    setToken(null)
    setUsername("")
    setScreen("auth")
  }

  if (screen === "auth") {
    return <AuthScreen onAuth={handleAuth} />
  }

  if (screen === "upload") {
    return (
      <UploadScreen
        token={token}
        username={username}
        onUploadDone={handleUploadDone}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <ChatScreen
      token={token}
      username={username}
      onReset={handleReset}
      onLogout={handleLogout}
    />
  )
}