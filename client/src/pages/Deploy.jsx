export default function Deploy({ deployResult, contractInfo, onReset }) {
  if (!deployResult) return null

  return (
    <div className="fade-in-up">
      <div className="deploy-result">
        <div className="success-icon">✓</div>
        <h3>🎉 Contract Deployed Successfully!</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
          Your CSV data is now stored on the local Ethereum blockchain
        </p>
        <div className="address">{deployResult.contractAddress}</div>
      </div>

      <div className="info-cards" style={{ marginTop: 32 }}>
        <div className="info-card">
          <div className="label">Contract Name</div>
          <div className="value accent">{deployResult.contractName}</div>
        </div>
        <div className="info-card">
          <div className="label">Network</div>
          <div className="value">Localhost:8545</div>
        </div>
        <div className="info-card">
          <div className="label">Status</div>
          <div className="value" style={{ color: 'var(--accent-cyan)' }}>✅ Live</div>
        </div>
      </div>

      {/* Deployment logs */}
      {deployResult.logs && deployResult.logs.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div className="log-viewer">
            <div className="log-header">
              <span className="terminal-icon">▶</span>
              <span>Deployment Output</span>
            </div>
            <div className="log-body">
              {deployResult.logs.map((log, i) => (
                <div key={i} className={`log-line ${
                  log.includes('✅') ? 'success' :
                  log.includes('❌') ? 'error' :
                  log.includes('🔨') || log.includes('🚀') ? 'info' : ''
                }`}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Interaction guide */}
      <div style={{
        marginTop: 32,
        padding: 28,
        background: 'var(--bg-glass)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <h4 style={{ marginBottom: 12, fontSize: 16 }}>💡 What's Next?</h4>
        <div style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8 }}>
          <p>Your smart contract is now deployed on the local Hardhat network. You can:</p>
          <ul style={{ paddingLeft: 20, marginTop: 8 }}>
            <li>Interact with it using Hardhat console: <code style={{
              padding: '2px 8px',
              background: 'var(--bg-tertiary)',
              borderRadius: 4,
              fontSize: 13,
              color: 'var(--accent-cyan)',
            }}>npx hardhat console --network localhost</code></li>
            <li>View records using the <code style={{
              padding: '2px 8px',
              background: 'var(--bg-tertiary)',
              borderRadius: 4,
              fontSize: 13,
              color: 'var(--accent-cyan)',
            }}>getRecord(index)</code> function</li>
            <li>Add more records using <code style={{
              padding: '2px 8px',
              background: 'var(--bg-tertiary)',
              borderRadius: 4,
              fontSize: 13,
              color: 'var(--accent-cyan)',
            }}>addRecord(...)</code></li>
            <li>Upload another CSV to generate a new contract</li>
          </ul>
        </div>
      </div>

      <div className="action-bar">
        <p>🔄 Want to convert another CSV file?</p>
        <div className="actions">
          <button className="btn btn-primary" onClick={onReset} id="new-upload-btn">
            ⬆ Upload New CSV
          </button>
        </div>
      </div>
    </div>
  )
}
