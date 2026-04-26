const steps = [
  { label: 'Upload CSV', icon: '📄' },
  { label: 'Preview Contract', icon: '📝' },
  { label: 'Compile & Deploy', icon: '🚀' },
]

export default function Pipeline({ currentStep }) {
  return (
    <div className="pipeline">
      {steps.map((step, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
          <div
            className={`pipeline-step ${
              index === currentStep ? 'active' : index < currentStep ? 'completed' : ''
            }`}
          >
            <div className="step-number">
              {index < currentStep ? '✓' : index + 1}
            </div>
            <span>{step.label}</span>
          </div>
          {index < steps.length - 1 && (
            <div className={`pipeline-connector ${index < currentStep ? 'active' : ''}`} />
          )}
        </div>
      ))}
    </div>
  )
}
