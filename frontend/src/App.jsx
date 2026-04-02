import { useState, useRef, useCallback } from "react"

const STATUS = {
  IDLE: "idle",
  UPLOADING: "uploading",
  SUCCESS: "success",
  ERROR: "error",
}

export default function App() {
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState(STATUS.IDLE)
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState("")
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const handleFile = (f) => {
    if (!f) return
    if (f.type !== "application/pdf") {
      setErrorMsg("Only PDF files are accepted.")
      setStatus(STATUS.ERROR)
      return
    }
    setFile(f)
    setStatus(STATUS.IDLE)
    setResult(null)
    setErrorMsg("")
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [])

  const onDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  const upload = async () => {
    if (!file) return
    setStatus(STATUS.UPLOADING)
    setResult(null)
    setErrorMsg("")
    console.log("entered")
    try {
      const formData = new FormData()
      formData.append("pdf", file)
      const res = await fetch("http://localhost:3000/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      console.log(data)
      if (!res.ok) throw new Error(data.error || "Upload failed")
      setResult(data)
      setStatus(STATUS.SUCCESS)
    } catch (err) {
      setErrorMsg(err.message)
      setStatus(STATUS.ERROR)
    }
  }

  const reset = () => {
    setFile(null)
    setStatus(STATUS.IDLE)
    setResult(null)
    setErrorMsg("")
  }

  return (
    <div style={styles.page}>
      {/* Grid bg */}
      <div style={styles.grid} />

      <div style={styles.wrap}>
        {/* Header */}
        <div style={styles.header}>
          <span style={styles.logo}>⬡</span>
          <h1 style={styles.title}>VigilantDoc</h1>
          <p style={styles.subtitle}>// PDF → Pinecone ingestion pipeline</p>
        </div>

        {/* Card */}
        <div style={styles.card}>

          {/* Drop zone */}
          <div
            style={{
              ...styles.dropzone,
              ...(dragging ? styles.dropzoneDragging : {}),
              ...(file ? styles.dropzoneHasFile : {}),
            }}
            onClick={() => inputRef.current.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />

            {file ? (
              <div style={styles.fileInfo}>
                <span style={styles.fileIcon}>📄</span>
                <span style={styles.fileName}>{file.name}</span>
                <span style={styles.fileSize}>{(file.size / 1024).toFixed(1)} KB</span>
              </div>
            ) : (
              <div style={styles.dropContent}>
                <div style={styles.dropIcon}>↑</div>
                <p style={styles.dropText}>Drop your PDF here</p>
                <p style={styles.dropHint}>or click to browse</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            {file && status !== STATUS.UPLOADING && (
              <button style={styles.btnGhost} onClick={reset}>
                ✕ Clear
              </button>
            )}
            <button
              style={{
                ...styles.btn,
                ...((!file || status === STATUS.UPLOADING) ? styles.btnDisabled : {}),
              }}
              onClick={upload}
              disabled={!file || status === STATUS.UPLOADING}
            >
              {status === STATUS.UPLOADING ? (
                <span style={styles.uploading}>
                  <span style={styles.spinner} /> Processing...
                </span>
              ) : "Upload & Ingest →"}
            </button>
          </div>

          {/* Status messages */}
          {status === STATUS.SUCCESS && result && (
            <div style={styles.successBox}>
              <div style={styles.successHeader}>✓ Ingestion complete</div>
              <div style={styles.successRow}>
                <span style={styles.label}>message</span>
                <span style={styles.value}>{result.message}</span>
              </div>
              <div style={styles.successRow}>
                <span style={styles.label}>chunks stored</span>
                <span style={{ ...styles.value, ...styles.accentText }}>{result.chunks}</span>
              </div>
            </div>
          )}

          {status === STATUS.ERROR && (
            <div style={styles.errorBox}>
              <span style={styles.errorIcon}>⚠</span>
              {errorMsg}
            </div>
          )}
        </div>

        {/* Footer */}
        <p style={styles.footer}>
          chunks are embedded via OpenAI · stored in Pinecone
        </p>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0b0c0f",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Mono', 'Courier New', monospace",
    color: "#e8eaf0",
    position: "relative",
    overflow: "hidden",
  },
  grid: {
    position: "fixed",
    inset: 0,
    backgroundImage:
      "linear-gradient(rgba(200,240,74,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(200,240,74,0.04) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
    pointerEvents: "none",
  },
  wrap: {
    position: "relative",
    zIndex: 1,
    width: "100%",
    maxWidth: 520,
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 32,
  },
  header: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    fontSize: 32,
    color: "#c8f04a",
    lineHeight: 1,
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 36,
    fontWeight: 800,
    letterSpacing: "-0.02em",
    color: "#e8eaf0",
    margin: 0,
  },
  subtitle: {
    fontSize: 12,
    color: "#5a5f72",
    letterSpacing: "0.05em",
  },
  card: {
    width: "100%",
    background: "#13151a",
    border: "1px solid #1e2128",
    borderRadius: 16,
    padding: 28,
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  dropzone: {
    border: "1.5px dashed #2a2d38",
    borderRadius: 12,
    padding: "48px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.2s ease",
    background: "transparent",
  },
  dropzoneDragging: {
    border: "1.5px dashed #c8f04a",
    background: "rgba(200,240,74,0.05)",
  },
  dropzoneHasFile: {
    border: "1.5px dashed #3a3f52",
    background: "rgba(200,240,74,0.04)",
  },
  dropContent: {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  dropIcon: {
    fontSize: 28,
    color: "#c8f04a",
    fontWeight: "bold",
    lineHeight: 1,
  },
  dropText: {
    fontSize: 15,
    color: "#e8eaf0",
    fontWeight: 500,
  },
  dropHint: {
    fontSize: 12,
    color: "#5a5f72",
  },
  fileInfo: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
  },
  fileIcon: {
    fontSize: 28,
  },
  fileName: {
    fontSize: 13,
    color: "#e8eaf0",
    wordBreak: "break-all",
    textAlign: "center",
  },
  fileSize: {
    fontSize: 11,
    color: "#5a5f72",
    background: "#1e2128",
    padding: "2px 10px",
    borderRadius: 20,
  },
  actions: {
    display: "flex",
    gap: 10,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  btn: {
    background: "#c8f04a",
    color: "#0b0c0f",
    border: "none",
    borderRadius: 8,
    padding: "11px 22px",
    fontSize: 13,
    fontFamily: "'DM Mono', monospace",
    fontWeight: 600,
    cursor: "pointer",
    letterSpacing: "0.02em",
    transition: "opacity 0.15s",
    flex: 1,
  },
  btnDisabled: {
    opacity: 0.35,
    cursor: "not-allowed",
  },
  btnGhost: {
    background: "transparent",
    color: "#5a5f72",
    border: "1px solid #2a2d38",
    borderRadius: 8,
    padding: "11px 16px",
    fontSize: 12,
    fontFamily: "'DM Mono', monospace",
    cursor: "pointer",
    transition: "color 0.15s, border-color 0.15s",
  },
  uploading: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  spinner: {
    display: "inline-block",
    width: 12,
    height: 12,
    border: "2px solid #0b0c0f",
    borderTop: "2px solid transparent",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
  successBox: {
    background: "rgba(200,240,74,0.07)",
    border: "1px solid rgba(200,240,74,0.2)",
    borderRadius: 10,
    padding: "16px 18px",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  successHeader: {
    color: "#c8f04a",
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: "0.04em",
  },
  successRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  label: {
    fontSize: 11,
    color: "#5a5f72",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    flexShrink: 0,
  },
  value: {
    fontSize: 12,
    color: "#e8eaf0",
    textAlign: "right",
  },
  accentText: {
    color: "#c8f04a",
    fontSize: 20,
    fontWeight: 700,
  },
  errorBox: {
    background: "rgba(255,79,79,0.07)",
    border: "1px solid rgba(255,79,79,0.25)",
    borderRadius: 10,
    padding: "14px 18px",
    fontSize: 13,
    color: "#ff6b6b",
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  errorIcon: {
    fontSize: 16,
    flexShrink: 0,
  },
  footer: {
    fontSize: 11,
    color: "#2e3140",
    letterSpacing: "0.05em",
    textAlign: "center",
  },
}