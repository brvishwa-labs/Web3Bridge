import { useEffect, useRef } from 'react'

export default function LogViewer({ logs = [] }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const getLineClass = (line) => {
    if (line.includes('✅') || line.includes('success') || line.includes('deployed')) return 'success'
    if (line.includes('❌') || line.includes('error') || line.includes('failed')) return 'error'
    if (line.includes('🔨') || line.includes('🚀') || line.includes('📝') || line.includes('🧹')) return 'info'
    return ''
  }

  const getTimestamp = () => {
    const now = new Date()
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
  }

  return (
    <div className="log-viewer">
      <div className="log-header">
        <span className="terminal-icon">▶</span>
        <span>Terminal — Deployment Logs</span>
      </div>
      <div className="log-body">
        {logs.length === 0 ? (
          <div className="log-line" style={{ opacity: 0.5 }}>
            Waiting for deployment...
          </div>
        ) : (
          logs.map((log, i) => (
            <div key={i} className={`log-line ${getLineClass(log)}`}>
              <span className="timestamp">[{getTimestamp()}]</span>
              {log}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
