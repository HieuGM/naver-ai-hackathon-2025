import React, { useState, useEffect } from 'react'
import { useData } from '../../contexts/DataContext'
import type { Task } from '../../types'

interface TaskModalProps {
  task?: Task | null
  onClose: () => void
}

export const TaskModal: React.FC<TaskModalProps> = ({ task, onClose }) => {
  const { addTask, updateTask } = useData()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as Task['priority'],
    category: 'assignment' as Task['category'],
    status: 'todo' as Task['status'],
    subject: '',
    estimatedHours: '',
    tags: '',
    groupMembers: ''
  })

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '', // Format for datetime-local
        priority: task.priority,
        category: task.category,
        status: task.status,
        subject: task.subject || '',
        estimatedHours: task.estimatedHours?.toString() || '',
        tags: task.tags.join(', '),
        groupMembers: task.groupMembers?.join(', ') || ''
      })
    }
  }, [task])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
      priority: formData.priority,
      category: formData.category,
      status: formData.status,
      subject: formData.subject.trim() || undefined,
      estimatedHours: formData.estimatedHours ? parseFloat(formData.estimatedHours) : undefined,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      groupMembers: formData.groupMembers ? 
        formData.groupMembers.split(',').map(member => member.trim()).filter(Boolean) : 
        undefined
    }

    if (task) {
      updateTask(task.id, taskData)
    } else {
      addTask(taskData)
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? '✏️ Chỉnh sửa nhiệm vụ' : '➕ Thêm nhiệm vụ mới'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Tên nhiệm vụ *</label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={handleChange('title')}
              placeholder="Ví dụ: Nộp bài tập Toán cao cấp"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Mô tả</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={handleChange('description')}
              placeholder="Mô tả chi tiết về nhiệm vụ..."
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Loại nhiệm vụ</label>
              <select
                id="category"
                value={formData.category}
                onChange={handleChange('category')}
              >
                <option value="assignment">📝 Bài tập</option>
                <option value="exam">📚 Thi cử</option>
                <option value="project">🎯 Dự án</option>
                <option value="work">💼 Công việc</option>
                <option value="personal">🎭 Cá nhân</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority">Độ ưu tiên</label>
              <select
                id="priority"
                value={formData.priority}
                onChange={handleChange('priority')}
              >
                <option value="low">🔵 Thấp</option>
                <option value="medium">🟡 Trung bình</option>
                <option value="high">🟠 Cao</option>
                <option value="urgent">🔴 Khẩn cấp</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status">Trạng thái</label>
              <select
                id="status"
                value={formData.status}
                onChange={handleChange('status')}
              >
                <option value="todo">⏳ Chờ làm</option>
                <option value="in-progress">🔄 Đang làm</option>
                <option value="completed">✅ Hoàn thành</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="subject">Môn học</label>
              <input
                id="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange('subject')}
                placeholder="Ví dụ: Toán cao cấp"
              />
            </div>

            <div className="form-group">
              <label htmlFor="estimatedHours">Thời gian dự kiến (giờ)</label>
              <input
                id="estimatedHours"
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedHours}
                onChange={handleChange('estimatedHours')}
                placeholder="2.5"
              />
            </div>

            <div className="form-group">
              <label htmlFor="dueDate">Hạn nộp</label>
              <input
                id="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={handleChange('dueDate')}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tags">Thẻ (tags)</label>
            <input
              id="tags"
              type="text"
              value={formData.tags}
              onChange={handleChange('tags')}
              placeholder="học tập, quan trọng, deadline (cách nhau bằng dấu phẩy)"
            />
          </div>

          {formData.category === 'project' && (
            <div className="form-group">
              <label htmlFor="groupMembers">Thành viên nhóm</label>
              <input
                id="groupMembers"
                type="text"
                value={formData.groupMembers}
                onChange={handleChange('groupMembers')}
                placeholder="Minh, Hương, Đức (cách nhau bằng dấu phẩy)"
              />
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn-primary">
              {task ? 'Cập nhật' : 'Thêm nhiệm vụ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
