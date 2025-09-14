import React, { useState, useEffect, useRef } from 'react'
import { useData } from '../../contexts/DataContext'
import type { Task } from '../../types'
import { formatDate, getCategoryIcon } from '../../utils/helpers'

interface FocusViewProps {
  onNewSession: () => void
}

export const FocusView: React.FC<FocusViewProps> = ({ onNewSession }) => {
  const { state, addStudySession } = useData()
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(25 * 60) // 25 minutes in seconds
  const [sessionType, setSessionType] = useState<'focus' | 'break'>('focus')
  const [customSubject, setCustomSubject] = useState('')
  const [sessionStartTime, setSessionStartTime] = useState<string | null>(null)
  const intervalRef = useRef<number | null>(null)

  const pendingTasks = state.tasks.filter(t => 
    t.status !== 'completed' && 
    (!t.dueDate || new Date(t.dueDate) >= new Date())
  ).sort((a, b) => {
    // Sort by priority and due date
    const priorityOrder = { 'urgent': 0, 'high': 1, 'medium': 2, 'low': 3 }
    const aPriority = priorityOrder[a.priority]
    const bPriority = priorityOrder[b.priority]
    
    if (aPriority !== bPriority) return aPriority - bPriority
    
    if (a.dueDate && b.dueDate) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    }
    if (a.dueDate) return -1
    if (b.dueDate) return 1
    
    return 0
  })

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, timeLeft])

  useEffect(() => {
    // Handle session completion
    if (isRunning && timeLeft === 0) {
      handleSessionComplete()
    }
  }, [timeLeft, isRunning])

  const startSession = () => {
    setIsRunning(true)
    setSessionStartTime(new Date().toISOString())
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }

  const pauseSession = () => {
    setIsRunning(false)
  }

  const resetSession = () => {
    setIsRunning(false)
    setTimeLeft(sessionType === 'focus' ? 25 * 60 : 5 * 60)
    setSessionStartTime(null)
  }

  const handleSessionComplete = () => {
    setIsRunning(false)
    
    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(
        sessionType === 'focus' ? '🎉 Phiên tập trung hoàn thành!' : '☕ Hết giờ nghỉ!',
        {
          body: sessionType === 'focus' 
            ? 'Bạn đã hoàn thành 25 phút tập trung. Hãy nghỉ ngơi!' 
            : 'Hãy bắt đầu phiên tập trung tiếp theo!',
          icon: '/favicon.ico'
        }
      )
    }

    // Save study session
    if (sessionType === 'focus' && sessionStartTime) {
      const subject = selectedTask?.subject || customSubject || 'Học tập'
      const duration = 25 // 25 minutes
      
      addStudySession({
        taskId: selectedTask?.id,
        subject,
        startTime: sessionStartTime,
        endTime: new Date().toISOString(),
        duration,
        productivity: 3, // Default, user can edit later
        type: 'focus'
      })
    }

    // Auto-switch between focus and break
    if (sessionType === 'focus') {
      setSessionType('break')
      setTimeLeft(5 * 60) // 5 minutes break
    } else {
      setSessionType('focus')
      setTimeLeft(25 * 60) // 25 minutes focus
    }
    
    setSessionStartTime(null)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getProgressPercentage = () => {
    const totalTime = sessionType === 'focus' ? 25 * 60 : 5 * 60
    return ((totalTime - timeLeft) / totalTime) * 100
  }

  return (
    <div className="focus-view">
      <div className="focus-header">
        <h1>🎯 Chế độ tập trung</h1>
        <p>Sử dụng kỹ thuật Pomodoro để tăng hiệu suất học tập</p>
      </div>

      {/* Timer Section */}
      <div className="timer-section">
        <div className={`timer-card ${sessionType} ${isRunning ? 'running' : ''}`}>
          <div className="timer-type">
            {sessionType === 'focus' ? '📚 Tập trung' : '☕ Nghỉ ngơi'}
          </div>
          
          <div className="timer-display">
            <div className="timer-circle">
              <svg className="timer-svg" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#e0e0e0"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={sessionType === 'focus' ? '#4CAF50' : '#FF9800'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - getProgressPercentage() / 100)}`}
                  transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1s ease' }}
                />
              </svg>
              <div className="timer-text">
                <div className="timer-time">{formatTime(timeLeft)}</div>
                <div className="timer-label">
                  {isRunning ? 'Đang chạy' : 'Tạm dừng'}
                </div>
              </div>
            </div>
          </div>

          <div className="timer-controls">
            {!isRunning ? (
              <button className="timer-btn start" onClick={startSession}>
                {timeLeft === (sessionType === 'focus' ? 25 * 60 : 5 * 60) ? '▶️ Bắt đầu' : '▶️ Tiếp tục'}
              </button>
            ) : (
              <button className="timer-btn pause" onClick={pauseSession}>
                ⏸️ Tạm dừng
              </button>
            )}
            
            <button className="timer-btn reset" onClick={resetSession}>
              🔄 Đặt lại
            </button>
            
            <button 
              className="timer-btn switch"
              onClick={() => {
                setSessionType(sessionType === 'focus' ? 'break' : 'focus')
                setTimeLeft(sessionType === 'focus' ? 5 * 60 : 25 * 60)
                setIsRunning(false)
              }}
            >
              🔄 Chuyển {sessionType === 'focus' ? 'nghỉ' : 'tập trung'}
            </button>
          </div>
        </div>
      </div>

      {/* Task Selection */}
      {sessionType === 'focus' && (
        <div className="task-selection">
          <h3>📋 Chọn nhiệm vụ để tập trung</h3>
          
          <div className="task-options">
            <div className="task-option custom">
              <label className="task-radio">
                <input
                  type="radio"
                  name="focusTask"
                  checked={!selectedTask}
                  onChange={() => setSelectedTask(null)}
                />
                <span className="radio-mark"></span>
                <div className="task-info">
                  <div className="task-title">📚 Tự do (không liên kết nhiệm vụ)</div>
                  <input
                    type="text"
                    placeholder="Nhập môn học hoặc chủ đề..."
                    value={customSubject}
                    onChange={(e) => setCustomSubject(e.target.value)}
                    className="custom-subject-input"
                  />
                </div>
              </label>
            </div>

            {pendingTasks.slice(0, 5).map(task => (
              <div key={task.id} className="task-option">
                <label className="task-radio">
                  <input
                    type="radio"
                    name="focusTask"
                    checked={selectedTask?.id === task.id}
                    onChange={() => setSelectedTask(task)}
                  />
                  <span className="radio-mark"></span>
                  <div className="task-info">
                    <div className="task-title">
                      {getCategoryIcon(task.category)} {task.title}
                    </div>
                    <div className="task-meta">
                      {task.subject && <span className="task-subject">{task.subject}</span>}
                      {task.dueDate && (
                        <span className="task-due">Hạn: {formatDate(task.dueDate)}</span>
                      )}
                      <span className={`task-priority ${task.priority}`}>
                        {task.priority === 'urgent' ? 'Khẩn' :
                         task.priority === 'high' ? 'Cao' :
                         task.priority === 'medium' ? 'TB' : 'Thấp'}
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            ))}
          </div>

          {pendingTasks.length > 5 && (
            <p className="more-tasks">
              Và {pendingTasks.length - 5} nhiệm vụ khác...
            </p>
          )}
        </div>
      )}

      {/* Focus Tips */}
      <div className="focus-tips">
        <h3>💡 Mẹo tập trung hiệu quả</h3>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-icon">🔕</div>
            <div className="tip-content">
              <h4>Tắt thông báo</h4>
              <p>Tắt điện thoại và các thông báo để tránh bị phân tâm</p>
            </div>
          </div>
          
          <div className="tip-card">
            <div className="tip-icon">🎵</div>
            <div className="tip-content">
              <h4>Nhạc nền</h4>
              <p>Nghe nhạc không lời hoặc âm thanh tự nhiên</p>
            </div>
          </div>
          
          <div className="tip-card">
            <div className="tip-icon">💧</div>
            <div className="tip-content">
              <h4>Uống nước</h4>
              <p>Giữ cơ thể đủ nước để duy trì sự tập trung</p>
            </div>
          </div>
          
          <div className="tip-card">
            <div className="tip-icon">🎯</div>
            <div className="tip-content">
              <h4>Mục tiêu rõ ràng</h4>
              <p>Đặt mục tiêu cụ thể cho từng phiên 25 phút</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="recent-focus-sessions">
        <h3>🕐 Phiên tập trung gần đây</h3>
        {state.studySessions.filter(s => s.type === 'focus').slice(0, 5).length === 0 ? (
          <p className="no-sessions">Chưa có phiên tập trung nào. Hãy bắt đầu ngay!</p>
        ) : (
          <div className="sessions-list">
            {state.studySessions
              .filter(s => s.type === 'focus')
              .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
              .slice(0, 5)
              .map(session => (
                <div key={session.id} className="session-summary">
                  <div className="session-subject">{session.subject}</div>
                  <div className="session-details">
                    <span className="session-date">{formatDate(session.startTime)}</span>
                    <span className="session-duration">{session.duration} phút</span>
                    <span className="session-productivity">
                      {'⭐'.repeat(session.productivity)}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        )}
        
        <button className="btn-secondary" onClick={onNewSession}>
          + Thêm phiên học thủ công
        </button>
      </div>
    </div>
  )
}
