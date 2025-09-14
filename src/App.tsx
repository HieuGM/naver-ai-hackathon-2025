import './App.css'
import { StudentTimeManager } from './components/StudentTimeManager'
import { DataProvider } from './contexts/DataContext'

function App() {
  return (
    <DataProvider>
      <StudentTimeManager />
    </DataProvider>
  )
}

export default App