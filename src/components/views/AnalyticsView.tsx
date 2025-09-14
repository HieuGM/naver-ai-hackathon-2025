import React, { useMemo } from 'react'
import { useData } from '../../contexts/DataContext'
import type { StudySession } from '../../types'
import { formatDate, getStudentTimePeriod } from '../../utils/helpers'

interface AnalyticsViewProps {
  onEditSession: (session: StudySession) => void
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ onEditSession }) => {
  const { state } = useData()

  const analytics = useMemo(() => {
    const tasks = state.tasks
    const sessions = state.studySessions

    // Task analytics
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === 'completed').length
    const overdueTasks = tasks.filter(t => 
      t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date()
    ).length
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // Priority distribution
    const priorityStats = {
      urgent: tasks.filter(t => t.priority === 'urgent').length,
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length
    }

    // Category distribution
    const categoryStats = {
      assignment: tasks.filter(t => t.category === 'assignment').length,
      exam: tasks.filter(t => t.category === 'exam').length,
      project: tasks.filter(t => t.category === 'project').length,
      personal: tasks.filter(t => t.category === 'personal').length,
      work: tasks.filter(t => t.category === 'work').length
    }

    // Study session analytics
    const totalStudyTime = sessions.reduce((sum, s) => sum + s.duration, 0)
    const averageProductivity = sessions.length > 0 
      ? sessions.reduce((sum, s) => sum + s.productivity, 0) / sessions.length 
      : 0
    
    // Daily study pattern
    const dailyStats: { [day: string]: { duration: number; sessions: number } } = {}
    sessions.forEach(session => {
      const date = new Date(session.startTime).toDateString()
      if (!dailyStats[date]) {
        dailyStats[date] = { duration: 0, sessions: 0 }
      }
      dailyStats[date].duration += session.duration
      dailyStats[date].sessions += 1
    })

    // Time period analysis
    const timePeriodStats: { [period: string]: number } = {}
    sessions.forEach(session => {
      const hour = new Date(session.startTime).getHours()
      const period = getStudentTimePeriod(hour)
      timePeriodStats[period] = (timePeriodStats[period] || 0) + session.duration
    })

    // Most productive time
    const mostProductiveTime = Object.entries(timePeriodStats)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Chưa có dữ liệu'

    // Subject analysis
    const subjectStats: { [subject: string]: { time: number; tasks: number } } = {}
    tasks.forEach(task => {
      if (task.subject) {
        if (!subjectStats[task.subject]) {
          subjectStats[task.subject] = { time: 0, tasks: 0 }
        }
        subjectStats[task.subject].tasks += 1
      }
    })
    sessions.forEach(session => {
      if (session.subject) {
        if (!subjectStats[session.subject]) {
          subjectStats[session.subject] = { time: 0, tasks: 0 }
        }
        subjectStats[session.subject].time += session.duration
      }
    })

    // Recent productivity trend (last 7 days)
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const recentSessions = sessions.filter(s => new Date(s.startTime) >= weekAgo)
    const weeklyProductivity = recentSessions.length > 0
      ? recentSessions.reduce((sum, s) => sum + s.productivity, 0) / recentSessions.length
      : 0

    return {
      totalTasks,
      completedTasks,
      overdueTasks,
      completionRate,
      priorityStats,
      categoryStats,
      totalStudyTime,
      averageProductivity,
      dailyStats,
      timePeriodStats,
      mostProductiveTime,
      subjectStats,
      weeklyProductivity
    }
  }, [state.tasks, state.studySessions])

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }

  const getProductivityEmoji = (score: number) => {
    if (score >= 4.5) return '🚀'
    if (score >= 3.5) return '⚡'
    if (score >= 2.5) return '👍'
    if (score >= 1.5) return '😐'
    return '😴'
  }

  const recentSessions = state.studySessions
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 10)

  return (
    <div className="analytics-view">
      <div className="analytics-header">
        <h1>📊 Thống kê & Phân tích</h1>
        <p>Theo dõi tiến độ học tập và hiệu suất làm việc của bạn</p>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card completion">
          <div className="metric-icon">✅</div>
          <div className="metric-content">
            <h3>Tỷ lệ hoàn thành</h3>
            <div className="metric-value">{analytics.completionRate}%</div>
            <div className="metric-detail">
              {analytics.completedTasks}/{analytics.totalTasks} nhiệm vụ
            </div>
          </div>
        </div>

        <div className="metric-card study-time">
          <div className="metric-icon">⏱️</div>
          <div className="metric-content">
            <h3>Tổng thời gian học</h3>
            <div className="metric-value">{formatDuration(analytics.totalStudyTime)}</div>
            <div className="metric-detail">
              {state.studySessions.length} phiên học
            </div>
          </div>
        </div>

        <div className="metric-card productivity">
          <div className="metric-icon">{getProductivityEmoji(analytics.averageProductivity)}</div>
          <div className="metric-content">
            <h3>Hiệu suất trung bình</h3>
            <div className="metric-value">{analytics.averageProductivity.toFixed(1)}/5</div>
            <div className="metric-detail">
              Tuần này: {analytics.weeklyProductivity.toFixed(1)}/5
            </div>
          </div>
        </div>

        <div className="metric-card overdue">
          <div className="metric-icon">⚠️</div>
          <div className="metric-content">
            <h3>Nhiệm vụ quá hạn</h3>
            <div className="metric-value">{analytics.overdueTasks}</div>
            <div className="metric-detail">
              Cần xử lý ngay
            </div>
          </div>
        </div>
      </div>

      {/* Charts and Analysis */}
      <div className="analysis-grid">
        {/* Priority Distribution */}
        <div className="analysis-card">
          <h3>📈 Phân bố độ ưu tiên</h3>
          <div className="priority-chart">
            {Object.entries(analytics.priorityStats).map(([priority, count]) => (
              <div key={priority} className="priority-bar">
                <div className="priority-label">
                  {priority === 'urgent' ? 'Khẩn' :
                   priority === 'high' ? 'Cao' :
                   priority === 'medium' ? 'TB' : 'Thấp'}
                </div>
                <div className="priority-bar-bg">
                  <div 
                    className={`priority-bar-fill ${priority}`}
                    style={{ width: `${analytics.totalTasks > 0 ? (count / analytics.totalTasks) * 100 : 0}%` }}
                  />
                </div>
                <div className="priority-count">{count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Time Period Analysis */}
        {/* <div className="analysis-card">
          <h3>⏰ Thời gian học hiệu quả nhất</h3>
          <div className="time-analysis">
            <div className="best-time">
              <span className="best-time-label">Thời điểm tốt nhất:</span>
              <span className="best-time-value">{analytics.mostProductiveTime}</span>
            </div>
            
            {/* Debug info
            <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
              Debug: Sessions và thời gian:
              {state.studySessions.map(session => {
                const hour = new Date(session.startTime).getHours()
                const period = getStudentTimePeriod(hour)
                return (
                  <div key={session.id}>
                    {session.startTime} → hour={hour} → {period} ({session.duration}min)
                  </div>
                )
              })}
            </div> */}
            
            {/* <div className="time-periods">
              {Object.entries(analytics.timePeriodStats).map(([period, duration]) => (
                <div key={period} className="time-period">
                  <span className="period-name">{period}</span>
                  <span className="period-duration">{formatDuration(duration)}</span>
                </div>
              ))}
            </div>
          </div>
        </div> */}

        {/* Subject Analysis */}
        <div className="analysis-card">
          <h3>📚 Phân tích theo môn học</h3>
          <div className="subject-stats">
            {Object.entries(analytics.subjectStats).map(([subject, stats]) => (
              <div key={subject} className="subject-row">
                <div className="subject-name">{subject}</div>
                <div className="subject-metrics">
                  <span className="subject-time">{formatDuration(stats.time)}</span>
                  <span className="subject-tasks">{stats.tasks} nhiệm vụ</span>
                </div>
              </div>
            ))}
            {Object.keys(analytics.subjectStats).length === 0 && (
              <p className="no-data">Chưa có dữ liệu môn học</p>
            )}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="analysis-card">
          <h3>🎯 Loại nhiệm vụ</h3>
          <div className="category-chart">
            {Object.entries(analytics.categoryStats).map(([category, count]) => {
              const percentage = analytics.totalTasks > 0 ? (count / analytics.totalTasks) * 100 : 0
              const categoryNames = {
                assignment: 'Bài tập',
                exam: 'Thi cử',
                project: 'Dự án',
                personal: 'Cá nhân',
                work: 'Công việc'
              }
              
              return (
                <div key={category} className="category-item">
                  <div className="category-info">
                    <span className="category-name">{categoryNames[category as keyof typeof categoryNames]}</span>
                    <span className="category-count">{count}</span>
                  </div>
                  <div className="category-bar">
                    <div 
                      className="category-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="category-percentage">{percentage.toFixed(0)}%</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Recent Study Sessions */}
      <div className="recent-sessions">
        <h3>📖 Phiên học gần đây</h3>
        {recentSessions.length === 0 ? (
          <p className="no-sessions">Chưa có phiên học nào được ghi nhận</p>
        ) : (
          <div className="sessions-list">
            {recentSessions.map(session => (
              <div 
                key={session.id} 
                className="session-item"
                onClick={() => onEditSession(session)}
              >
                <div className="session-main">
                  <div className="session-subject">{session.subject}</div>
                  <div className="session-time">
                    {formatDate(session.startTime)} - {formatDuration(session.duration)}
                  </div>
                </div>
                <div className="session-details">
                  <div className="session-productivity">
                    {getProductivityEmoji(session.productivity)} {session.productivity}/5
                  </div>
                  <div className="session-type">
                    {session.type === 'focus' ? '🎯 Tập trung' :
                     session.type === 'review' ? '📝 Ôn tập' :
                     session.type === 'group' ? '👥 Nhóm' : '☕ Nghỉ ngơi'}
                  </div>
                </div>
                {session.notes && (
                  <div className="session-notes">{session.notes}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Insights and Recommendations */}
      <div className="insights-section">
        <h3>💡 Gợi ý cải thiện</h3>
        <div className="insights-list">
          {analytics.overdueTasks > 0 && (
            <div className="insight warning">
              <span className="insight-icon">⚠️</span>
              <span className="insight-text">
                Bạn có {analytics.overdueTasks} nhiệm vụ quá hạn. Hãy ưu tiên hoàn thành chúng!
              </span>
            </div>
          )}
          
          {analytics.completionRate < 50 && analytics.totalTasks > 0 && (
            <div className="insight warning">
              <span className="insight-icon">📉</span>
              <span className="insight-text">
                Tỷ lệ hoàn thành nhiệm vụ thấp ({analytics.completionRate}%). 
                Thử chia nhỏ nhiệm vụ và đặt deadline thực tế hơn.
              </span>
            </div>
          )}

          {analytics.averageProductivity < 3 && state.studySessions.length > 0 && (
            <div className="insight tip">
              <span className="insight-icon">💪</span>
              <span className="insight-text">
                Hiệu suất học tập có thể cải thiện. Thử học vào {analytics.mostProductiveTime} 
                hoặc áp dụng kỹ thuật Pomodoro.
              </span>
            </div>
          )}

          {analytics.completionRate >= 80 && (
            <div className="insight success">
              <span className="insight-icon">🎉</span>
              <span className="insight-text">
                Tuyệt vời! Bạn có tỷ lệ hoàn thành nhiệm vụ cao. Tiếp tục duy trì!
              </span>
            </div>
          )}

          {state.studySessions.length === 0 && (
            <div className="insight tip">
              <span className="insight-icon">📚</span>
              <span className="insight-text">
                Hãy bắt đầu ghi nhận các phiên học để theo dõi tiến độ tốt hơn!
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
