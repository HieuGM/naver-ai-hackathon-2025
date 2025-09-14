export interface Task {
  id: string
  title: string
  description?: string
  dueDate?: string // ISO string
  createdAt: string
  updatedAt: string
  completedAt?: string
  status: 'todo' | 'in-progress' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: 'assignment' | 'exam' | 'project' | 'personal' | 'work'
  tags: string[]
  estimatedHours?: number
  actualHours?: number
  subject?: string
  groupMembers?: string[]
}

export interface StudySession {
  id: string
  taskId?: string
  subject: string
  startTime: string // ISO string
  endTime?: string // ISO string
  duration: number // minutes
  productivity: 1 | 2 | 3 | 4 | 5 // rating
  notes?: string
  type: 'focus' | 'review' | 'group' | 'break'
}

export interface Schedule {
  id: string
  title: string
  type: 'class' | 'exam' | 'deadline' | 'meeting' | 'personal'
  startTime: string // ISO string
  endTime: string // ISO string
  location?: string
  description?: string
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly'
  reminder?: number // minutes before
}

export interface StudentProfile {
  name: string
  university: string
  major: string
  year: number
  productiveTimes: Array<{ start: string; end: string; day: number }> // day: 0-6 (Sun-Sat)
  averageProcrastination: number // multiplier for time estimates
  goals: string[]
}

export type ViewMode = 'dashboard' | 'calendar' | 'analytics' | 'focus'

export interface AppState {
  tasks: Task[]
  studySessions: StudySession[]
  schedule: Schedule[]
  profile: StudentProfile
  currentView: ViewMode
}

export interface TimeStats {
  totalStudyTime: number
  averageProductivity: number
  completedTasks: number
  overdueTasks: number
  streak: number
  bestProductiveTime: string
}
