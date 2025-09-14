import React, { useState, useEffect } from 'react'
import { useData } from '../../contexts/DataContext'
import type { StudySession } from '../../types'

interface StudySessionModalProps {
  session?: StudySession | null
  onClose: () => void
}

export const StudySessionModal: React.FC<StudySessionModalProps> = ({ session, onClose }) => {
  const { addStudySession, updateStudySession, state } = useData()
  const [formData, setFormData] = useState({
    taskId: '',
    subject: '',
    startTime: '',
    endTime: '',
    duration: '',
    productivity: 3 as 1 | 2 | 3 | 4 | 5,
    notes: '',
    type: 'focus' as StudySession['type']
  })

  useEffect(() => {
    if (session) {
      setFormData({
        taskId: session.taskId || '',
        subject: session.subject,
        startTime: session.startTime.slice(0, 16), // Format for datetime-local
        endTime: session.endTime?.slice(0, 16) || '',
        duration: session.duration.toString(),
        productivity: session.productivity,
        notes: session.notes || '',
        type: session.type
      })
    } else {
      // Set default start time to now
      const now = new Date()
      const startTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
      setFormData(prev => ({ ...prev, startTime }))
    }
  }, [session])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    let calculatedDuration = parseInt(formData.duration)
    
    // If both start and end time are provided, calculate duration
    if (formData.startTime && formData.endTime) {
      const start = new Date(formData.startTime)
      const end = new Date(formData.endTime)
      calculatedDuration = Math.round((end.getTime() - start.getTime()) / (1000 * 60))
    }

    const sessionData = {
      taskId: formData.taskId || undefined,
      subject: formData.subject.trim(),
      startTime: new Date(formData.startTime).toISOString(),
      endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined,
      duration: calculatedDuration,
      productivity: formData.productivity,
      notes: formData.notes.trim() || undefined,
      type: formData.type
    }

    if (session) {
      updateStudySession(session.id, sessionData)
    } else {
      addStudySession(sessionData)
    }
    
    onClose()
  }

  const handleChange = (field: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
  }

  const handleProductivityChange = (rating: 1 | 2 | 3 | 4 | 5) => {
    setFormData(prev => ({ ...prev, productivity: rating }))
  }

  const getProductivityLabel = (rating: number) => {
    switch (rating) {
      case 1: return '😴 Rất kém'
      case 2: return '😐 Kém'
      case 3: return '😊 Bình thường'
      case 4: return '😄 Tốt'
      case 5: return '🚀 Xuất sắc'
      default: return ''
    }
  }

  const availableTasks = state.tasks.filter(t => t.status !== 'completed')

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{session ? '✏️ Chỉnh sửa phiên học' : '📚 Thêm phiên học'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="session-form">
          <div className="form-group">
            <label htmlFor="subject">Môn học / Chủ đề *</label>
            <input
              id="subject"
              type="text"
              value={formData.subject}
              onChange={handleChange('subject')}
              placeholder="Ví dụ: Lập trình Web, Toán cao cấp"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="taskId">Liên kết với nhiệm vụ (tùy chọn)</label>
            <select
              id="taskId"
              value={formData.taskId}
              onChange={handleChange('taskId')}
            >
              <option value="">-- Không liên kết --</option>
              {availableTasks.map(task => (
                <option key={task.id} value={task.id}>
                  {task.title} {task.subject ? `(${task.subject})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="type">Loại phiên học</label>
              <select
                id="type"
                value={formData.type}
                onChange={handleChange('type')}
              >
                <option value="focus">🎯 Tập trung</option>
                <option value="review">📝 Ôn tập</option>
                <option value="group">👥 Nhóm</option>
                <option value="break">☕ Nghỉ ngơi</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="duration">Thời lượng (phút)</label>
              <input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={handleChange('duration')}
                placeholder="25"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startTime">Thời gian bắt đầu</label>
              <input
                id="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={handleChange('startTime')}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">Thời gian kết thúc (tùy chọn)</label>
              <input
                id="endTime"
                type="datetime-local"
                value={formData.endTime}
                onChange={handleChange('endTime')}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Đánh giá hiệu suất</label>
            <div className="productivity-rating">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  type="button"
                  className={`rating-btn ${formData.productivity >= rating ? 'active' : ''}`}
                  onClick={() => handleProductivityChange(rating as 1 | 2 | 3 | 4 | 5)}
                >
                  ⭐
                </button>
              ))}
              <span className="rating-label">
                {getProductivityLabel(formData.productivity)}
              </span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Ghi chú</label>
            <textarea
              id="notes"
              value={formData.notes}
              onChange={handleChange('notes')}
              placeholder="Những gì bạn đã học, cảm nhận về phiên học..."
              rows={3}
            />
          </div>

          <div className="session-tips">
            <h4>💡 Mẹo ghi nhận phiên học hiệu quả:</h4>
            <ul>
              <li>Ghi lại những gì bạn đã hoàn thành</li>
              <li>Đánh giá trung thực về mức độ tập trung</li>
              <li>Ghi chú những khó khăn gặp phải</li>
              <li>Lên kế hoạch cho phiên học tiếp theo</li>
            </ul>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              {session ? 'Cập nhật' : 'Lưu phiên học'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
