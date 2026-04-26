import { useState } from 'react'
import FileUpload from '../components/FileUpload'

export default function Home({ apiBase, onGenerated }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleGenerate = async () => {
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('csvFile', file)

      const res = await fetch(`${apiBase}/generate`, {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Generation failed')
      }

      onGenerated(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fade-in">
      <div className="hero">
        <div className="hero-badge">
          ⚡ CSV → Smart Contract Pipeline
        </div>
        <h1>
          Transform Your Data Into{' '}
          <span className="gradient-text">Smart Contracts</span>
        </h1>
        <p>
          Upload a CSV file and watch it automatically convert into a Solidity
          smart contract, compiled and deployed to your local blockchain.
        </p>
      </div>

      <FileUpload
        onFileSelected={setFile}
        selectedFile={file}
        onRemove={() => setFile(null)}
      />

      {error && (
        <div className="toast error" style={{ position: 'relative', marginTop: 16, right: 'auto', bottom: 'auto' }}>
          ❌ {error}
        </div>
      )}

      <div className="generate-btn-wrapper" style={{ textAlign: 'center' }}>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleGenerate}
          disabled={!file || loading}
          id="generate-btn"
        >
          {loading ? (
            <>
              <div className="spinner"></div>
              Generating Contract...
            </>
          ) : (
            <>⚡ Generate Smart Contract</>
          )}
        </button>
      </div>

      <div className="features">
        <div className="feature-card">
          <div className="icon">📄</div>
          <h4>Auto-Parse CSV</h4>
          <p>
            Automatically detects column names and data types from your CSV
            headers. Numbers become uint256, text becomes string.
          </p>
        </div>
        <div className="feature-card">
          <div className="icon">📝</div>
          <h4>Generate Solidity</h4>
          <p>
            Creates a complete smart contract with structs, storage, events,
            insert functions, and getters — all from your data.
          </p>
        </div>
        <div className="feature-card">
          <div className="icon">🚀</div>
          <h4>Deploy Instantly</h4>
          <p>
            Compiles with Hardhat and deploys to a local Ethereum node.
            Your data lives on-chain in seconds.
          </p>
        </div>
      </div>
    </div>
  )
}
