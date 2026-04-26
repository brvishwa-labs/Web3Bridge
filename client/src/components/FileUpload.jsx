import { useState, useRef } from 'react'

export default function FileUpload({ onFileSelected, selectedFile, onRemove }) {
  const [dragover, setDragover] = useState(false)
  const inputRef = useRef(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragover(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragover(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragover(false)
    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith('.csv')) {
      onFileSelected(file)
    }
  }

  const handleClick = () => {
    inputRef.current?.click()
  }

  const handleChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      onFileSelected(file)
    }
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return (
    <div
      className={`upload-zone ${dragover ? 'dragover' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      id="csv-upload-zone"
    >
      <input
        type="file"
        ref={inputRef}
        accept=".csv"
        onChange={handleChange}
        id="csv-file-input"
      />
      <div className="upload-zone-content">
        <div className="upload-icon">⬆</div>
        <h3>Drop your CSV file here</h3>
        <p>or click to browse files</p>
        <div className="file-types">Supports: .csv files up to 5MB</div>

        {selectedFile && (
          <div className="file-info" onClick={(e) => e.stopPropagation()}>
            <span className="file-icon">📄</span>
            <span>{selectedFile.name} ({formatSize(selectedFile.size)})</span>
            <button
              className="file-remove"
              onClick={(e) => {
                e.stopPropagation()
                onRemove()
              }}
              id="remove-file-btn"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
