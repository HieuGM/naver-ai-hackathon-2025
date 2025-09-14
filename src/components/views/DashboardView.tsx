import React, { useState, useMemo } from 'react'
import { useData } from '../../contexts/DataContext'
import type { Task } from '../../types'
import { formatDate, isOverdue, isDueToday, isDueTomorrow, getTimeUntilDue, getPriorityColor, getCategoryIcon } from '../../utils/helpers'

interface DashboardViewProps {
  onNewTask: () => void
  onEditTask: (task: Task) => void
  onNewSession: () => void
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNewTask, onEditTask, onNewSession }) => {
  const { state, updateTask, deleteTask } = useData()
  const [filter, setFilter] = useState('')
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'created'>('dueDate')
  const [showCompleted, setShowCompleted] = useState(false)

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = state.tasks.filter(task => {
      if (!showCompleted && task.status === 'completed') return false
      if (filter && !task.title.toLowerCase().includes(filter.toLowerCase()) && 
          !task.tags.some(tag => tag.toLowerCase().includes(filter.toLowerCase()))) {
        return false
      }
      return true
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        case 'priority':
          const priorityOrder = { 'urgent': 0, 'high': 1, 'medium': 2, 'low': 3 }
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        default:
          return 0
      }
    })

    return filtered
  }, [state.tasks, filter, sortBy, showCompleted])

  const urgentTasks = state.tasks.filter(t => 
    t.status !== 'completed' && t.dueDate && 
    (isOverdue(t.dueDate) || isDueToday(t.dueDate) || isDueTomorrow(t.dueDate))
  )

  const toggleTaskStatus = (task: Task) => {
    const newStatus = task.status === 'completed' ? 'todo' : 
                     task.status === 'todo' ? 'in-progress' : 'completed'
    updateTask(task.id, { 
      status: newStatus,
      ...(newStatus === 'completed' ? { completedAt: new Date().toISOString() } : {})
    })
  }

  const getTaskRowClass = (task: Task) => {
    let classes = ['task-row']
    if (task.status === 'completed') classes.push('completed')
    if (task.dueDate && isOverdue(task.dueDate) && task.status !== 'completed') classes.push('overdue')
    if (task.dueDate && isDueToday(task.dueDate)) classes.push('due-today')
    return classes.join(' ')
  }

  return (
    <div className="dashboard-view">
      {/* Quick Stats */}
      <div className="stats-grid">
        <div className="stat-card urgent">
          <h3>⚠️ Cần chú ý</h3>
          <div className="stat-number">{urgentTasks.length}</div>
          <p>Nhiệm vụ sắp hết hạn</p>
        </div>
        <div className="stat-card">
          <h3>📋 Tổng số</h3>
          <div className="stat-number">{state.tasks.filter(t => t.status !== 'completed').length}</div>
          <p>Nhiệm vụ chưa hoàn thành</p>
        </div>
        <div className="stat-card">
          <h3>⚡ Hôm nay</h3>
          <div className="stat-number">{state.tasks.filter(t => t.dueDate && isDueToday(t.dueDate)).length}</div>
          <p>Có hạn hôm nay</p>
        </div>
        <div className="stat-card">
          <h3>📚 Học tập</h3>
          <div className="stat-number">{state.studySessions.length}</div>
          <p>Phiên học gần đây</p>
        </div>
      </div>

      {/* Urgent Tasks Alert */}
      {urgentTasks.length > 0 && (
        <div className="urgent-alert">
          <h3>🚨 Cần xử lý ngay!</h3>
          <div className="urgent-tasks">
            {urgentTasks.slice(0, 3).map(task => (
              <div key={task.id} className="urgent-task" onClick={() => onEditTask(task)}>
                <span className="urgent-task-title">{getCategoryIcon(task.category)} {task.title}</span>
                <span className="urgent-task-time">
                  {task.dueDate && getTimeUntilDue(task.dueDate)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="dashboard-controls">
        <div className="search-section">
          <input
            type="text"
            placeholder="🔍 Tìm kiếm nhiệm vụ..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-section">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="sort-select"
          >
            <option value="dueDate">Sắp xếp theo hạn</option>
            <option value="priority">Sắp xếp theo độ ưu tiên</option>
            <option value="created">Sắp xếp theo ngày tạo</option>
          </select>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
            />
            Hiện nhiệm vụ đã hoàn thành
          </label>
        </div>

        <div className="action-section">
          <button className="btn-primary" onClick={onNewTask}>
            + Thêm nhiệm vụ
          </button>
          <button className="btn-secondary" onClick={onNewSession}>
            🎯 Bắt đầu học
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="task-list">
        <div className="task-list-header">
          <h2>📋 Danh sách nhiệm vụ ({filteredAndSortedTasks.length})</h2>
        </div>
        
        {filteredAndSortedTasks.length === 0 ? (
          <div className="empty-state">
            <h3>🎉 Không có nhiệm vụ nào!</h3>
            <p>Hãy thêm nhiệm vụ mới hoặc thay đổi bộ lọc</p>
          </div>
        ) : (
          <div className="task-table">
            <div className="task-table-header">
              <div className="col-checkbox"></div>
              <div className="col-title">Tên nhiệm vụ</div>
              <div className="col-subject">Môn học</div>
              <div className="col-priority">Ưu tiên</div>
              <div className="col-due">Hạn nộp</div>
              <div className="col-status">Trạng thái</div>
              <div className="col-actions">Thao tác</div>
            </div>
            
            {filteredAndSortedTasks.map(task => (
              <div key={task.id} className={getTaskRowClass(task)}>
                <div className="col-checkbox">
                  <input
                    type="checkbox"
                    checked={task.status === 'completed'}
                    onChange={() => toggleTaskStatus(task)}
                  />
                </div>
                <div className="col-title" onClick={() => onEditTask(task)}>
                  <div className="task-title">
                    {getCategoryIcon(task.category)} {task.title}
                  </div>
                  {task.description && (
                    <div className="task-description">{task.description}</div>
                  )}
                  {task.tags.length > 0 && (
                    <div className="task-tags">
                      {task.tags.map(tag => (
                        <span key={tag} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="col-subject">{task.subject || '—'}</div>
                <div className="col-priority">
                  <span 
                    className="priority-badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority === 'urgent' ? 'Khẩn' : 
                     task.priority === 'high' ? 'Cao' :
                     task.priority === 'medium' ? 'TB' : 'Thấp'}
                  </span>
                </div>
                <div className="col-due">
                  {task.dueDate ? (
                    <div className="due-date">
                      <div>{formatDate(task.dueDate)}</div>
                      <div className="time-until">
                        {getTimeUntilDue(task.dueDate)}
                      </div>
                    </div>
                  ) : '—'}
                </div>
                <div className="col-status">
                  <span className={`status-badge status-${task.status}`}>
                    {task.status === 'todo' ? 'Chờ' :
                     task.status === 'in-progress' ? 'Đang làm' : 'Xong'}
                  </span>
                </div>
                <div className="col-actions">
                  <button 
                    className="btn-icon"
                    onClick={() => onEditTask(task)}
                    title="Chỉnh sửa"
                  >
                    ✏️
                  </button>
                  <button 
                    className="btn-icon delete"
                    onClick={() => {
                      if (confirm('Bạn có chắc muốn xóa nhiệm vụ này?')) {
                        deleteTask(task.id)
                      }
                    }}
                    title="Xóa"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
