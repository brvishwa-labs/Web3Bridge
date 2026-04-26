import { useEffect } from 'react'

export default function Navbar({ hardhatStatus, setHardhatStatus }) {
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/status')
        const data = await res.json()
        setHardhatStatus(data.hardhatRunning)
      } catch {
        setHardhatStatus(false)
      }
    }

    checkStatus()
    const interval = setInterval(checkStatus, 5000)
    return () => clearInterval(interval)
  }, [setHardhatStatus])

  return (
    <nav className="navbar">
      <a href="/" className="navbar-brand" onClick={(e) => { e.preventDefault(); window.location.reload() }}>
        <div className="navbar-logo">W3</div>
        <div className="navbar-title">
          <span>Web3Bridge</span>
        </div>
      </a>
      <div className="navbar-status">
        <div className={`dot ${hardhatStatus ? 'active' : ''}`}></div>
        {hardhatStatus ? 'Hardhat Node Running' : 'Hardhat Node Offline'}
      </div>
    </nav>
  )
}
