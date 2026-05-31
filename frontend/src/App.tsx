import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Candidates from './pages/Candidates'
import Scheduler from './pages/Scheduler'
import Interviews from './pages/Interviews'
import Settings from './pages/Settings'
import ConfirmInterview from './pages/ConfirmInterview'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/confirm" element={<ConfirmInterview />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/scheduler" element={<Scheduler />} />
          <Route path="/interviews" element={<Interviews />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
