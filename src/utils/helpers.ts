export const formatDate = (date: string | Date, format: 'short' | 'long' | 'time' = 'short'): string => {
  const d = typeof date === 'string' ? new Date(date) : date
  
  switch (format) {
    case 'short':
      return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
    case 'long':
      return d.toLocaleDateString('vi-VN', { 
        weekday: 'long', 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric' 
      })
    case 'time':
      return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    default:
      return d.toLocaleDateString('vi-VN')
  }
}

export const isOverdue = (dueDate: string): boolean => {
  return new Date(dueDate) < new Date()
}

export const isDueToday = (dueDate: string): boolean => {
  const due = new Date(dueDate)
  const today = new Date()
  return due.toDateString() === today.toDateString()
}

export const isDueTomorrow = (dueDate: string): boolean => {
  const due = new Date(dueDate)
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return due.toDateString() === tomorrow.toDateString()
}

export const getTimeUntilDue = (dueDate: string): string => {
  const due = new Date(dueDate)
  const now = new Date()
  const diff = due.getTime() - now.getTime()
  
  if (diff < 0) return 'Quá hạn'
  
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)
  
  if (days > 0) return `${days} ngày`
  if (hours > 0) return `${hours} giờ`
  
  const minutes = Math.floor(diff / (1000 * 60))
  return `${minutes} phút`
}

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const calculateProductivityScore = (actualTime: number, estimatedTime: number): number => {
  if (!estimatedTime) return 3
  const ratio = actualTime / estimatedTime
  if (ratio <= 0.8) return 5 // Faster than expected
  if (ratio <= 1.0) return 4 // On time
  if (ratio <= 1.5) return 3 // Slightly delayed
  if (ratio <= 2.0) return 2 // Delayed
  return 1 // Significantly delayed
}

export const getVietnameseWeekday = (date: Date): string => {
  const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']
  return days[date.getDay()]
}

export const getStudentTimePeriod = (hour: number): string => {
  if (hour < 6) return 'Đêm khuya'
  if (hour < 12) return 'Buổi sáng'
  if (hour < 14) return 'Buổi trưa'
  if (hour < 18) return 'Buổi chiều'
  if (hour < 22) return 'Buổi tối'
  return 'Đêm'
}

export const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'urgent': return '#ff4757'
    case 'high': return '#ff7675'
    case 'medium': return '#fdcb6e'
    case 'low': return '#6c5ce7'
    default: return '#74b9ff'
  }
}

export const getCategoryIcon = (category: string): string => {
  switch (category) {
    case 'assignment': return '📝'
    case 'exam': return '📚'
    case 'project': return '🎯'
    case 'work': return '💼'
    case 'personal': return '🎭'
    default: return '📋'
  }
}
