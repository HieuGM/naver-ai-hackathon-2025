import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { AppState, Task, StudySession, Schedule, StudentProfile, ViewMode } from '../types'
import { generateId } from '../utils/helpers'

interface DataContextType {
  state: AppState
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  addStudySession: (session: Omit<StudySession, 'id'>) => void
  updateStudySession: (id: string, updates: Partial<StudySession>) => void
  addScheduleItem: (item: Omit<Schedule, 'id'>) => void
  updateScheduleItem: (id: string, updates: Partial<Schedule>) => void
  deleteScheduleItem: (id: string) => void
  updateProfile: (updates: Partial<StudentProfile>) => void
  setView: (view: ViewMode) => void
  seedSampleData: () => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

const STORAGE_KEY = 'student-time-manager-v1'

const initialProfile: StudentProfile = {
  name: 'Sinh viên',
  university: 'Đại học',
  major: 'Ngành học',
  year: 2,
  productiveTimes: [
    { start: '08:00', end: '11:00', day: 1 },
    { start: '14:00', end: '17:00', day: 1 },
    { start: '19:00', end: '22:00', day: 1 },
  ],
  averageProcrastination: 1.5,
  goals: ['Hoàn thành tốt học kỳ', 'Cân bằng học tập và nghỉ ngơi']
}

const initialState: AppState = {
  tasks: [],
  studySessions: [],
  schedule: [],
  profile: initialProfile,
  currentView: 'dashboard'
}

type Action =
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; id: string; updates: Partial<Task> }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'ADD_STUDY_SESSION'; session: StudySession }
  | { type: 'UPDATE_STUDY_SESSION'; id: string; updates: Partial<StudySession> }
  | { type: 'ADD_SCHEDULE_ITEM'; item: Schedule }
  | { type: 'UPDATE_SCHEDULE_ITEM'; id: string; updates: Partial<Schedule> }
  | { type: 'DELETE_SCHEDULE_ITEM'; id: string }
  | { type: 'UPDATE_PROFILE'; updates: Partial<StudentProfile> }
  | { type: 'SET_VIEW'; view: ViewMode }
  | { type: 'LOAD_STATE'; state: AppState }
  | { type: 'SEED_DATA'; data: Partial<AppState> }

const dataReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_TASK':
      return { ...state, tasks: [action.task, ...state.tasks] }
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.id
            ? { ...task, ...action.updates, updatedAt: new Date().toISOString() }
            : task
        )
      }
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.id)
      }
    
    case 'ADD_STUDY_SESSION':
      return { ...state, studySessions: [action.session, ...state.studySessions] }
    
    case 'UPDATE_STUDY_SESSION':
      return {
        ...state,
        studySessions: state.studySessions.map(session =>
          session.id === action.id
            ? { ...session, ...action.updates }
            : session
        )
      }
    
    case 'ADD_SCHEDULE_ITEM':
      return { ...state, schedule: [action.item, ...state.schedule] }
    
    case 'UPDATE_SCHEDULE_ITEM':
      return {
        ...state,
        schedule: state.schedule.map(item =>
          item.id === action.id
            ? { ...item, ...action.updates }
            : item
        )
      }
    
    case 'DELETE_SCHEDULE_ITEM':
      return {
        ...state,
        schedule: state.schedule.filter(item => item.id !== action.id)
      }
    
    case 'UPDATE_PROFILE':
      return {
        ...state,
        profile: { ...state.profile, ...action.updates }
      }
    
    case 'SET_VIEW':
      return { ...state, currentView: action.view }
    
    case 'LOAD_STATE':
      return action.state
    
    case 'SEED_DATA':
      return { ...state, ...action.data }
    
    default:
      return state
  }
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState)

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsedState = JSON.parse(saved)
        dispatch({ type: 'LOAD_STATE', state: { ...initialState, ...parsedState } })
      }
    } catch (error) {
      console.warn('Failed to load saved data:', error)
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.warn('Failed to save data:', error)
    }
  }, [state])

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    const task: Task = {
      ...taskData,
      id: generateId(),
      createdAt: now,
      updatedAt: now
    }
    dispatch({ type: 'ADD_TASK', task })
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', id, updates })
  }

  const deleteTask = (id: string) => {
    dispatch({ type: 'DELETE_TASK', id })
  }

  const addStudySession = (sessionData: Omit<StudySession, 'id'>) => {
    const session: StudySession = {
      ...sessionData,
      id: generateId()
    }
    dispatch({ type: 'ADD_STUDY_SESSION', session })
  }

  const updateStudySession = (id: string, updates: Partial<StudySession>) => {
    dispatch({ type: 'UPDATE_STUDY_SESSION', id, updates })
  }

  const addScheduleItem = (itemData: Omit<Schedule, 'id'>) => {
    const item: Schedule = {
      ...itemData,
      id: generateId()
    }
    dispatch({ type: 'ADD_SCHEDULE_ITEM', item })
  }

  const updateScheduleItem = (id: string, updates: Partial<Schedule>) => {
    dispatch({ type: 'UPDATE_SCHEDULE_ITEM', id, updates })
  }

  const deleteScheduleItem = (id: string) => {
    dispatch({ type: 'DELETE_SCHEDULE_ITEM', id })
  }

  const updateProfile = (updates: Partial<StudentProfile>) => {
    dispatch({ type: 'UPDATE_PROFILE', updates })
  }

  const setView = (view: ViewMode) => {
    dispatch({ type: 'SET_VIEW', view })
  }

  const seedSampleData = () => {
    const sampleTasks: Task[] = [
      {
        id: generateId(),
        title: 'Nộp bài tập Toán cao cấp',
        description: 'Chương 3: Tích phân và ứng dụng',
        dueDate: new Date().toISOString(), // Hôm nay
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'todo',
        priority: 'high',
        category: 'assignment',
        tags: ['toán', 'deadline'],
        estimatedHours: 3,
        subject: 'Toán cao cấp'
      },
      {
        id: generateId(),
        title: 'Thi giữa kỳ Lập trình Web',
        description: 'Ôn tập HTML, CSS, JavaScript',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 ngày sau
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'in-progress',
        priority: 'urgent',
        category: 'exam',
        tags: ['web', 'thi'],
        estimatedHours: 8,
        subject: 'Lập trình Web'
      },
      {
        id: generateId(),
        title: 'Dự án nhóm AI',
        description: 'Xây dựng chatbot cho website trường',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'todo',
        priority: 'medium',
        category: 'project',
        tags: ['ai', 'nhóm', 'chatbot'],
        estimatedHours: 20,
        subject: 'Trí tuệ nhân tạo',
        groupMembers: ['Minh', 'Hương', 'Đức']
      }
    ]

    // Add more sample tasks to test 20+ items
    for (let i = 4; i <= 25; i++) {
      // Make some tasks due today
      let dueDate
      if (i <= 6) {
        // Tasks 4, 5, 6 due today
        dueDate = new Date().toISOString()
      } else if (i <= 8) {
        // Tasks 7, 8 due tomorrow
        dueDate = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
      } else {
        // Other tasks random 2-30 days
        dueDate = new Date(Date.now() + (Math.random() * 28 + 2) * 24 * 60 * 60 * 1000).toISOString()
      }
      
      sampleTasks.push({
        id: generateId(),
        title: `Nhiệm vụ mẫu ${i}`,
        description: `Mô tả cho nhiệm vụ số ${i}`,
        dueDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: ['todo', 'in-progress', 'completed'][Math.floor(Math.random() * 3)] as Task['status'],
        priority: ['low', 'medium', 'high', 'urgent'][Math.floor(Math.random() * 4)] as Task['priority'],
        category: ['assignment', 'exam', 'project', 'personal', 'work'][Math.floor(Math.random() * 5)] as Task['category'],
        tags: ['học tập', 'deadline', 'quan trọng'].slice(0, Math.floor(Math.random() * 3) + 1),
        estimatedHours: Math.floor(Math.random() * 8) + 1,
        subject: ['Toán', 'Lý', 'Hóa', 'Anh văn', 'Lập trình'][Math.floor(Math.random() * 5)]
      })
    }

    const sampleSessions: StudySession[] = [
      {
        id: generateId(),
        subject: 'Lập trình Web',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        duration: 90,
        productivity: 4,
        notes: 'Học về React hooks',
        type: 'focus'
      }
    ]

    dispatch({
      type: 'SEED_DATA',
      data: {
        tasks: sampleTasks,
        studySessions: sampleSessions
      }
    })
  }

  const value: DataContextType = {
    state,
    addTask,
    updateTask,
    deleteTask,
    addStudySession,
    updateStudySession,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    updateProfile,
    setView,
    seedSampleData
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = (): DataContextType => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
