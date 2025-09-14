import React, { useState } from 'react'
import { useData } from '../contexts/DataContext'
import { DashboardView } from './views/DashboardView'
import { CalendarView } from './views/CalendarView'
import { AnalyticsView } from './views/AnalyticsView'
import { FocusView } from './views/FocusView'
import { TaskModal } from './modals/TaskModal'
import { StudySessionModal } from './modals/StudySessionModal'
import type { Task, StudySession } from '../types'
import './StudentTimeManager.css'

export const StudentTimeManager: React.FC = () => {
  const { state, setView, seedSampleData } = useData()
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showSessionModal, setShowSessionModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editingSession, setEditingSession] = useState<StudySession | null>(null)

  const handleNewTask = () => {
    setEditingTask(null)
    setShowTaskModal(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowTaskModal(true)
  }

  const handleNewSession = () => {
    setEditingSession(null)
    setShowSessionModal(true)
  }

  const handleEditSession = (session: StudySession) => {
    setEditingSession(session)
    setShowSessionModal(true)
  }

  const renderCurrentView = () => {
    switch (state.currentView) {
      case 'dashboard':
        return (
          <DashboardView
            onNewTask={handleNewTask}
            onEditTask={handleEditTask}
            onNewSession={handleNewSession}
          />
        )
      case 'calendar':
        return (
          <CalendarView
            onNewTask={handleNewTask}
            onEditTask={handleEditTask}
          />
        )
      case 'analytics':
        return (
          <AnalyticsView
            onEditSession={handleEditSession}
          />
        )
      case 'focus':
        return (
          <FocusView
            onNewSession={handleNewSession}
          />
        )
      default:
        return <DashboardView onNewTask={handleNewTask} onEditTask={handleEditTask} onNewSession={handleNewSession} />
    }
  }

  return (
    <div className="student-time-manager">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>📚 StudyFlow</h1>
          <p className="subtitle">Quản lý thời gian thông minh cho sinh viên Việt Nam</p>
        </div>
        
        <nav className="main-nav">
          <button
            className={state.currentView === 'dashboard' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('dashboard')}
          >
            🏠 Tổng quan
          </button>
          <button
            className={state.currentView === 'calendar' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('calendar')}
          >
            📅 Lịch
          </button>
          <button
            className={state.currentView === 'analytics' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('analytics')}
          >
            📊 Thống kê
          </button>
          <button
            className={state.currentView === 'focus' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setView('focus')}
          >
            🎯 Tập trung
          </button>
        </nav>

        <div className="header-actions">
          <button className="btn-secondary" onClick={seedSampleData}>
            Dữ liệu mẫu
          </button>
          <button className="btn-primary" onClick={handleNewTask}>
            + Thêm nhiệm vụ
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {renderCurrentView()}
      </main>

      {/* Modals */}
      {showTaskModal && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setShowTaskModal(false)
            setEditingTask(null)
          }}
        />
      )}

      {showSessionModal && (
        <StudySessionModal
          session={editingSession}
          onClose={() => {
            setShowSessionModal(false)
            setEditingSession(null)
          }}
        />
      )}

      {/* Quick Stats Footer */}
      <footer className="app-footer">
        <div className="quick-stats">
          <span>📋 {state.tasks.length} nhiệm vụ</span>
          <span>✅ {state.tasks.filter(t => t.status === 'completed').length} hoàn thành</span>
          <span>⏰ {state.tasks.filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()).length} quá hạn</span>
          <span>📚 {state.studySessions.length} phiên học</span>
        </div>
      </footer>
    </div>
  )
}
