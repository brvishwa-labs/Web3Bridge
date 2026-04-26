import { useState } from 'react'
import CodePreview from '../components/CodePreview'
import LogViewer from '../components/LogViewer'

export default function Preview({ apiBase, solidityCode, contractInfo, onDeployed, onBack }) {
  const [deploying, setDeploying] = useState(false)
  const [logs, setLogs] = useState([])
  const [error, setError] = useState(null)

  const handleDeploy = async () => {
    setDeploying(true)
    setError(null)
    setLogs(['[Deploy] 🚀 Starting deployment pipeline...'])

    try {
      setLogs(prev => [...prev, '[Deploy] 🧹 Cleaning old artifacts...'])

      await new Promise(r => setTimeout(r, 500))
      setLogs(prev => [...prev, '[Deploy] 🔨 Compiling contract with Hardhat...'])

      const res = await fetch(`${apiBase}/deploy`, {
        method: 'POST',
      })

      const data = await res.json()

      if (!res.ok) {
        const errorLogs = data.logs || []
        setLogs(prev => [...prev, ...errorLogs, `[Deploy] ❌ ${data.error || 'Deployment failed'}`])
        if (data.details) {
          setLogs(prev => [...prev, data.details])
        }
        throw new Error(data.error || 'Deployment failed')
      }

      // Add server logs
      if (data.logs) {
        setLogs(data.logs)
      }

      // Small delay for visual effect, then transition
      await new Promise(r => setTimeout(r, 800))
      onDeployed(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeploying(false)
    }
  }

  return (
    <div className="fade-in">
      <div className="page-title">
        <h2>📝 Generated Smart Contract</h2>
        <p>Review your auto-generated Solidity contract before deploying to the local blockchain.</p>
      </div>

      <div className="info-cards">
        <div className="info-card">
          <div className="label">Contract Name</div>
          <div className="value accent">{contractInfo?.contractName}</div>
        </div>
        <div className="info-card">
          <div className="label">Columns</div>
          <div className="value">{contractInfo?.columns?.length}</div>
        </div>
        <div className="info-card">
          <div className="label">Records</div>
          <div className="value">{contractInfo?.rowCount}</div>
        </div>
        <div className="info-card">
          <div className="label">Network</div>
          <div className="value" style={{ fontSize: 16 }}>Hardhat Local</div>
        </div>
      </div>

      {/* Column details */}
      {contractInfo?.columns && (
        <div style={{ marginBottom: 24 }}>
          <div style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
          }}>
            {contractInfo.columns.map((col, i) => (
              <span key={i} style={{
                padding: '6px 14px',
                borderRadius: 100,
                background: col.solidityType === 'uint256' ? 'rgba(59,130,246,0.15)' : 'rgba(124,58,237,0.15)',
                color: col.solidityType === 'uint256' ? '#3b82f6' : '#7c3aed',
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                {col.name}: {col.solidityType}
              </span>
            ))}
          </div>
        </div>
      )}

      <CodePreview code={solidityCode} filename={`${contractInfo?.contractName || 'Generated'}.sol`} />

      {/* Deploy logs */}
      {(deploying || logs.length > 0) && (
        <div style={{ marginTop: 32 }}>
          <LogViewer logs={logs} />
        </div>
      )}

      {error && (
        <div className="toast error" style={{ position: 'relative', marginTop: 16, right: 'auto', bottom: 'auto' }}>
          ❌ {error}
        </div>
      )}

      <div className="action-bar">
        <p>
          {deploying
            ? '⏳ Compiling and deploying your contract...'
            : '✅ Contract generated successfully. Ready to deploy?'
          }
        </p>
        <div className="actions">
          <button className="btn btn-secondary" onClick={onBack} disabled={deploying} id="back-btn">
            ← Start Over
          </button>
          <button
            className="btn btn-primary"
            onClick={handleDeploy}
            disabled={deploying}
            id="deploy-btn"
          >
            {deploying ? (
              <>
                <div className="spinner"></div>
                Deploying...
              </>
            ) : (
              <>🚀 Compile & Deploy</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
