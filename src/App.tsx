import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/client-login" element={<LoginPage tab="client" />} />
        <Route path="/vendor-login" element={<LoginPage tab="vendor" />} />
        <Route path="*" element={<Navigate to="/client-login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
