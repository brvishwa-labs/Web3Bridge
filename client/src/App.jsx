import { useState, useCallback } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Pipeline from './components/Pipeline'
import Home from './pages/Home'
import Preview from './pages/Preview'
import Deploy from './pages/Deploy'

const API_BASE = 'http://localhost:3001/api'

function App() {
  const [currentStep, setCurrentStep] = useState(0) // 0=upload, 1=preview, 2=deploy
  const [generatedCode, setGeneratedCode] = useState(null)
  const [contractInfo, setContractInfo] = useState(null)
  const [deployResult, setDeployResult] = useState(null)
  const [hardhatStatus, setHardhatStatus] = useState(false)

  const handleGenerated = useCallback((data) => {
    setGeneratedCode(data.solidityCode)
    setContractInfo({
      contractName: data.contractName,
      columns: data.columns,
      rowCount: data.rowCount,
    })
    setCurrentStep(1)
  }, [])

  const handleDeployed = useCallback((data) => {
    setDeployResult(data)
    setCurrentStep(2)
  }, [])

  const handleReset = useCallback(() => {
    setCurrentStep(0)
    setGeneratedCode(null)
    setContractInfo(null)
    setDeployResult(null)
  }, [])

  return (
    <Router>
      <Navbar hardhatStatus={hardhatStatus} setHardhatStatus={setHardhatStatus} />
      <Pipeline currentStep={currentStep} />
      <main className="main-container">
        <Routes>
          <Route
            path="/"
            element={
              currentStep === 0 ? (
                <Home apiBase={API_BASE} onGenerated={handleGenerated} />
              ) : currentStep === 1 ? (
                <Preview
                  apiBase={API_BASE}
                  solidityCode={generatedCode}
                  contractInfo={contractInfo}
                  onDeployed={handleDeployed}
                  onBack={handleReset}
                />
              ) : (
                <Deploy
                  deployResult={deployResult}
                  contractInfo={contractInfo}
                  onReset={handleReset}
                />
              )
            }
          />
        </Routes>
      </main>
    </Router>
  )
}

export default App
