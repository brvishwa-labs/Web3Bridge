import { useState } from 'react'

/**
 * Simple Solidity syntax highlighter
 */
function highlightSolidity(code) {
  const lines = code.split('\n')
  return lines.map((line, i) => {
    let highlighted = line
      // Escape HTML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

    // Comments
    highlighted = highlighted.replace(
      /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm,
      '<span class="comment">$1</span>'
    )

    // Strings
    highlighted = highlighted.replace(
      /("(?:[^"\\]|\\.)*")/g,
      '<span class="string">$1</span>'
    )

    // Pragma
    highlighted = highlighted.replace(
      /(pragma\s+solidity\s+[^;]+;)/g,
      '<span class="pragma">$1</span>'
    )

    // Keywords
    highlighted = highlighted.replace(
      /\b(contract|struct|function|event|emit|returns?|public|view|memory|indexed|require|uint256|string|mapping|address|bool|modifier|constructor|import|is|abstract|interface|library|override|virtual|external|internal|private|pure|payable|storage|calldata)\b/g,
      '<span class="keyword">$1</span>'
    )

    // Numbers
    highlighted = highlighted.replace(
      /\b(\d+)\b/g,
      '<span class="number">$1</span>'
    )

    // SPDX
    highlighted = highlighted.replace(
      /(SPDX-License-Identifier:\s*\S+)/g,
      '<span class="comment">$1</span>'
    )

    return `<span class="line-number" style="color:#6e7681;user-select:none;display:inline-block;width:3ch;text-align:right;margin-right:16px;">${i + 1}</span>${highlighted}`
  }).join('\n')
}

export default function CodePreview({ code, filename = 'Generated.sol' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
      const textarea = document.createElement('textarea')
      textarea.value = code
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="code-preview-section fade-in-up">
      <div className="code-header">
        <div className="code-header-left">
          <div className="dot-group">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span className="filename">{filename}</span>
        </div>
        <button className="copy-btn" onClick={handleCopy} id="copy-code-btn">
          {copied ? '✓ Copied!' : '📋 Copy'}
        </button>
      </div>
      <div className="code-body">
        <pre dangerouslySetInnerHTML={{ __html: highlightSolidity(code) }} />
      </div>
    </div>
  )
}
