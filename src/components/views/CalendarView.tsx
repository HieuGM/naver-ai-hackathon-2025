import React, { useState } from 'react'
import { useData } from '../../contexts/DataContext'
import type { Task } from '../../types'
import { formatDate, isDueToday, getVietnameseWeekday, getCategoryIcon, getPriorityColor } from '../../utils/helpers'

interface CalendarViewProps {
  onNewTask: () => void
  onEditTask: (task: Task) => void
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onNewTask, onEditTask }) => {
  const { state } = useData()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1))
    setCurrentDate(newDate)
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7))
    setCurrentDate(newDate)
  }

  const getCalendarDays = () => {
    if (viewMode === 'week') {
      return getWeekDays()
    }
    return getMonthDays()
  }

  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate)
    const day = startOfWeek.getDay()
    startOfWeek.setDate(currentDate.getDate() - day)

    const days = []
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)
      days.push(date)
    }
    return days
  }

  const getMonthDays = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(firstDay.getDate() - firstDay.getDay())
    
    const days = []
    let currentDay = new Date(startDate)
    
    while (currentDay <= lastDay || currentDay.getDay() !== 0) {
      days.push(new Date(currentDay))
      currentDay.setDate(currentDay.getDate() + 1)
      
      if (days.length > 42) break // Max 6 weeks
    }
    
    return days
  }

  const getTasksForDate = (date: Date) => {
    return state.tasks.filter(task => {
      if (!task.dueDate) return false
      const taskDate = new Date(task.dueDate)
      return taskDate.toDateString() === date.toDateString()
    })
  }

  const getScheduleForDate = (date: Date) => {
    return state.schedule.filter(item => {
      const itemDate = new Date(item.startTime)
      return itemDate.toDateString() === date.toDateString()
    })
  }

  const isToday = (date: Date) => {
    return date.toDateString() === new Date().toDateString()
  }

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth()
  }

  const calendarDays = getCalendarDays()

  return (
    <div className="calendar-view">
      {/* Calendar Header */}
      <div className="calendar-header">
        <div className="calendar-nav">
          <button 
            className="nav-btn"
            onClick={() => viewMode === 'month' ? navigateMonth('prev') : navigateWeek('prev')}
          >
            ‹
          </button>
          <h2 className="calendar-title">
            {viewMode === 'month' ? (
              `Tháng ${currentDate.getMonth() + 1}, ${currentDate.getFullYear()}`
            ) : (
              `Tuần ${formatDate(calendarDays[0])} - ${formatDate(calendarDays[6])}`
            )}
          </h2>
          <button 
            className="nav-btn"
            onClick={() => viewMode === 'month' ? navigateMonth('next') : navigateWeek('next')}
          >
            ›
          </button>
        </div>

        <div className="calendar-controls">
          <div className="view-toggle">
            <button 
              className={viewMode === 'month' ? 'toggle-btn active' : 'toggle-btn'}
              onClick={() => setViewMode('month')}
            >
              Tháng
            </button>
            <button 
              className={viewMode === 'week' ? 'toggle-btn active' : 'toggle-btn'}
              onClick={() => setViewMode('week')}
            >
              Tuần
            </button>
          </div>

          <button 
            className="btn-primary"
            onClick={() => setCurrentDate(new Date())}
          >
            Hôm nay
          </button>
          
          <button className="btn-secondary" onClick={onNewTask}>
            + Thêm nhiệm vụ
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className={`calendar-grid ${viewMode}`}>
        {/* Weekday Headers */}
        <div className="weekday-headers">
          {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(day => (
            <div key={day} className="weekday-header">{day}</div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="calendar-days">
          {calendarDays.map((date, index) => {
            const tasks = getTasksForDate(date)
            const scheduleItems = getScheduleForDate(date)
            const dayClass = [
              'calendar-day',
              isToday(date) ? 'today' : '',
              !isCurrentMonth(date) && viewMode === 'month' ? 'other-month' : '',
              tasks.some(t => t.status !== 'completed') ? 'has-tasks' : ''
            ].filter(Boolean).join(' ')

            return (
              <div key={index} className={dayClass}>
                <div className="day-number">{date.getDate()}</div>
                
                {viewMode === 'week' && (
                  <div className="day-name">{getVietnameseWeekday(date)}</div>
                )}

                <div className="day-content">
                  {/* Schedule Items */}
                  {scheduleItems.map(item => (
                    <div key={item.id} className="schedule-item">
                      <span className="schedule-time">
                        {new Date(item.startTime).toLocaleTimeString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                      <span className="schedule-title">{item.title}</span>
                    </div>
                  ))}

                  {/* Tasks */}
                  {tasks.map(task => (
                    <div 
                      key={task.id} 
                      className={`task-item ${task.status} ${task.priority}`}
                      onClick={() => onEditTask(task)}
                      style={{ borderLeft: `3px solid ${getPriorityColor(task.priority)}` }}
                    >
                      <div className="task-content">
                        <span className="task-icon">{getCategoryIcon(task.category)}</span>
                        <span className="task-title">{task.title}</span>
                        {task.status === 'completed' && <span className="completed-check">✓</span>}
                      </div>
                      
                      {viewMode === 'week' && task.description && (
                        <div className="task-description">{task.description}</div>
                      )}
                    </div>
                  ))}

                  {/* Empty state for week view */}
                  {viewMode === 'week' && tasks.length === 0 && scheduleItems.length === 0 && (
                    <div 
                      className="empty-day"
                      onClick={() => {
                        // Could add quick task creation for this date
                        onNewTask()
                      }}
                    >
                      <span className="add-task-hint">+ Thêm nhiệm vụ</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="calendar-legend">
        <h3>Chú thích:</h3>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color urgent"></div>
            <span>Khẩn cấp</span>
          </div>
          <div className="legend-item">
            <div className="legend-color high"></div>
            <span>Cao</span>
          </div>
          <div className="legend-item">
            <div className="legend-color medium"></div>
            <span>Trung bình</span>
          </div>
          <div className="legend-item">
            <div className="legend-color low"></div>
            <span>Thấp</span>
          </div>
          <div className="legend-item">
            <div className="legend-color completed"></div>
            <span>Hoàn thành</span>
          </div>
        </div>
      </div>

      {/* Today's Summary */}
      {isToday(currentDate) && (
        <div className="today-summary">
          <h3>📅 Hôm nay ({formatDate(new Date(), 'long')})</h3>
          <div className="today-tasks">
            {state.tasks
              .filter(task => task.dueDate && isDueToday(task.dueDate))
              .map(task => (
                <div 
                  key={task.id} 
                  className={`today-task ${task.status}`}
                  onClick={() => onEditTask(task)}
                >
                  <span className="task-check">
                    {task.status === 'completed' ? '✅' : '⏳'}
                  </span>
                  <span className="task-info">
                    {getCategoryIcon(task.category)} {task.title}
                  </span>
                  <span className="task-priority" style={{ color: getPriorityColor(task.priority) }}>
                    {task.priority === 'urgent' ? 'KHẨN' : task.priority.toUpperCase()}
                  </span>
                </div>
              ))}
            
            {state.tasks.filter(task => task.dueDate && isDueToday(task.dueDate)).length === 0 && (
              <p className="no-tasks">🎉 Không có nhiệm vụ nào hết hạn hôm nay!</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
