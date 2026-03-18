import './AttendanceDisplay.css'

const AttendanceDisplay = ({ rollNumbers, attendance, currentIndex }) => {
  const presentCount = Object.values(attendance).filter(Boolean).length
  const totalCount = rollNumbers.length
  const attendancePercentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : 0

  // Determine which rows to show (current and nearby)
  const startIndex = Math.max(0, currentIndex - 2)
  const endIndex = Math.min(rollNumbers.length, currentIndex + 3)
  const displayRolls = rollNumbers.slice(startIndex, endIndex)

  return (
    <div className="attendance-display">
      <h3>📊 Attendance Status</h3>
      
      <div className="stats-grid">
        <div className="stat-card present">
          <p className="stat-label">Present</p>
          <p className="stat-value">{presentCount}</p>
        </div>
        <div className="stat-card absent">
          <p className="stat-label">Absent</p>
          <p className="stat-value">{totalCount - presentCount}</p>
        </div>
        <div className="stat-card percentage">
          <p className="stat-label">Percentage</p>
          <p className="stat-value">{attendancePercentage}%</p>
        </div>
      </div>

      <div className="attendance-list">
        <h4>Roll Numbers</h4>
        <div className="list-container">
          {displayRolls.map((roll, idx) => {
            const actualIndex = startIndex + idx
            const isPresent = attendance[roll]
            const isCurrent = actualIndex === currentIndex

            return (
              <div 
                key={roll} 
                className={`attendance-item ${isPresent ? 'present' : 'absent'} ${isCurrent ? 'current' : ''}`}
              >
                <div className="item-content">
                  <span className="roll-label">{roll}</span>
                  <span className={`status-badge ${isPresent ? 'present' : 'absent'}`}>
                    {isPresent ? '✅ Present' : '⭕ Absent'}
                  </span>
                </div>
                {isCurrent && <div className="current-indicator">→</div>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="info-message">
        <p>📌 Showing current and nearby roll numbers for easy tracking</p>
      </div>
    </div>
  )
}

export default AttendanceDisplay