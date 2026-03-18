import { useState, useEffect } from 'react'
import './App.css'
import RollNumberList from './components/RollNumberList'
import SpeechRecognition from './components/SpeechRecognition'
import AttendanceDisplay from './components/AttendanceDisplay'
import { exportToCSV } from './services/csvExport'

export default function App() {
  const [rollNumbers, setRollNumbers] = useState([])
  const [attendance, setAttendance] = useState({})
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isListening, setIsListening] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(false)
  const [systemStatus, setSystemStatus] = useState('idle') // idle, listening, processing

  // Initialize attendance object
  useEffect(() => {
    if (rollNumbers.length > 0) {
      const initialAttendance = {}
      rollNumbers.forEach(roll => {
        initialAttendance[roll] = false
      })
      setAttendance(initialAttendance)
      setCurrentIndex(0)
    }
  }, [rollNumbers])

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        try {
          const text = event.target.result
          const rolls = text.split('\n')
            .map(roll => roll.trim())
            .filter(roll => roll.length > 0)
          
          if (rolls.length > 0) {
            setRollNumbers(rolls)
            setUploadedFile(true)
          } else {
            alert('No roll numbers found in file')
          }
        } catch (error) {
          alert('Error reading file: ' + error.message)
        }
      }
      reader.readAsText(file)
    }
  }

  const handleMarkPresent = () => {
    if (currentIndex < rollNumbers.length) {
      const currentRoll = rollNumbers[currentIndex]
      setAttendance(prev => ({
        ...prev,
        [currentRoll]: true
      }))
      moveToNext()
    }
  }

  const handleMarkAbsent = () => {
    if (currentIndex < rollNumbers.length) {
      moveToNext()
    }
  }

  const moveToNext = () => {
    if (currentIndex < rollNumbers.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      alert('All roll numbers completed!')
    }
  }

  const handleExportCSV = () => {
    exportToCSV(rollNumbers, attendance)
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset attendance?')) {
      const initialAttendance = {}
      rollNumbers.forEach(roll => {
        initialAttendance[roll] = false
      })
      setAttendance(initialAttendance)
      setCurrentIndex(0)
    }
  }

  const handleSkip = () => {
    moveToNext()
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📋 Voice-Based Attendance System</h1>
        <p>Using Web Speech API</p>
      </header>

      <main className="app-main">
        {!uploadedFile ? (
          <div className="upload-section">
            <h2>Step 1: Upload Roll Numbers</h2>
            <p>Upload a text file with one roll number per line</p>
            <input 
              type="file" 
              accept=".txt,.csv" 
              onChange={handleFileUpload}
              className="file-input"
            />
            <div className="format-info">
              <h3>📄 File Format Example:</h3>
              <pre>
101
102
103
104
CS-001
CS-002
              </pre>
            </div>
          </div>
        ) : (
          <>
            <div className="controls-section">
              <div className="status-bar">
                <span className="status-label">Progress:</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{width: `${((currentIndex + 1) / rollNumbers.length) * 100}%`}}
                  ></div>
                </div>
                <span className="status-count">{currentIndex + 1} / {rollNumbers.length}</span>
              </div>

              <div className="action-buttons">
                <button onClick={handleExportCSV} className="btn btn-export">
                  📥 Export to CSV
                </button>
                <button onClick={handleReset} className="btn btn-reset">
                  🔄 Reset
                </button>
                <button onClick={() => setUploadedFile(false)} className="btn btn-upload">
                  📂 Upload New List
                </button>
              </div>
            </div>

            <div className="main-content">
              <div className="left-panel">
                <SpeechRecognition 
                  currentRollNumber={rollNumbers[currentIndex]}
                  onPresentDetected={handleMarkPresent}
                  isListening={isListening}
                  setIsListening={setIsListening}
                  systemStatus={systemStatus}
                  setSystemStatus={setSystemStatus}
                />
              </div>

              <div className="center-panel">
                <AttendanceDisplay
                  rollNumbers={rollNumbers}
                  attendance={attendance}
                  currentIndex={currentIndex}
                />
              </div>

              <div className="right-panel">
                <div className="quick-actions">
                  <h3>Quick Actions</h3>
                  <button 
                    onClick={handleMarkPresent}
                    className="btn btn-present"
                  >
                    ✅ Mark Present
                  </button>
                  <button 
                    onClick={handleMarkAbsent}
                    className="btn btn-absent"
                  >
                    ❌ Mark Absent
                  </button>
                  <button 
                    onClick={handleSkip}
                    className="btn btn-skip"
                  >
                    ⏭️ Skip
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>🔐 All processing happens locally. No data is sent to any server.</p>
      </footer>
    </div>
  )
}