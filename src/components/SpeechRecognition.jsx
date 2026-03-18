import { useEffect, useRef, useState } from 'react'
import './SpeechRecognition.css'

const SpeechRecognition = ({ 
  currentRollNumber, 
  onPresentDetected, 
  isListening, 
  setIsListening,
  systemStatus,
  setSystemStatus
}) => {
  const recognitionRef = useRef(null)
  const [transcript, setTranscript] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState('')
  const audioContextRef = useRef(null)

  useEffect(() => {
    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      setError('Web Speech API not supported in your browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
      setTranscript('')
      setError('')
      setSystemStatus('listening')
      announceRollNumber(currentRollNumber)
    }

    recognition.onresult = (event) => {
      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript.toLowerCase()
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        } else {
          interimTranscript += transcript
        }
      }

      setTranscript(finalTranscript || interimTranscript)

      // Check for "present" keyword in final transcript
      if (finalTranscript.includes('present')) {
        setSystemStatus('processing')
        setTranscript('✅ Present detected!')
        speakFeedback('Present marked')
        setTimeout(() => {
          onPresentDetected()
          setSystemStatus('idle')
        }, 500)
      }
    }

    recognition.onerror = (event) => {
      setError(`Error: ${event.error}`)
      setSystemStatus('idle')
    }

    recognition.onend = () => {
      setIsListening(false)
      setSystemStatus('idle')
    }

    recognitionRef.current = recognition
  }, [currentRollNumber, onPresentDetected, setIsListening, setSystemStatus])

  const announceRollNumber = (rollNumber) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(rollNumber)
      utterance.rate = 0.9
      utterance.pitch = 1.0
      utterance.volume = 1.0
      
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      
      window.speechSynthesis.speak(utterance)
    }
  }

  const speakFeedback = (message) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message)
      utterance.rate = 1.0
      window.speechSynthesis.speak(utterance)
    }
  }

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }

  return (
    <div className="speech-recognition">
      <h3>🎤 Voice Recognition</h3>
      
      <div className="roll-number-display">
        <p className="label">Current Roll Number:</p>
        <p className="roll-number">{currentRollNumber || 'None'}</p>
      </div>

      <div className={`status-indicator ${systemStatus}`}>
        <div className="status-dot"></div>
        <span className="status-text">
          {systemStatus === 'idle' && 'Ready'}
          {systemStatus === 'listening' && 'Listening...'}
          {systemStatus === 'processing' && 'Processing...'}
        </span>
      </div>

      <div className={`transcript-box ${transcript ? 'active' : ''}`}>
        <p className="transcript-label">Transcript:</p>
        <p className="transcript-text">{transcript || 'Waiting for input...'}</p>
      </div>

      <div className="button-group">
        <button 
          onClick={startListening}
          disabled={isListening}
          className="btn-listen"
        >
          🎙️ Start Listening
        </button>
        <button 
          onClick={stopListening}
          disabled={!isListening}
          className="btn-stop"
        >
          ⏹️ Stop Listening
        </button>
      </div>

      {isSpeaking && (
        <div className="speaking-indicator">
          <span className="pulse"></span> Speaking...
        </div>
      )}

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="info-box">
        <p><strong>📌 How it works:</strong></p>
        <ol>
          <li>Click "Start Listening"</li>
          <li>System will announce the roll number</li>
          <li>Say "Present" when your name is called</li>
          <li>Attendance will be marked automatically</li>
        </ol>
      </div>
    </div>
  )
}

export default SpeechRecognition