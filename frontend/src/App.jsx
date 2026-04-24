import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductInsights from './pages/ProductInsights'
import CustomerMarketplace from './pages/CustomerMarketplace'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Seller routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute role="seller"><Dashboard /></ProtectedRoute>
          } />
          <Route path="/products" element={
            <ProtectedRoute role="seller"><Products /></ProtectedRoute>
          } />
          <Route path="/products/:id" element={
            <ProtectedRoute role="seller"><ProductInsights /></ProtectedRoute>
          } />

          {/* Customer route — new marketplace */}
          <Route path="/marketplace" element={
            <ProtectedRoute role="customer"><CustomerMarketplace /></ProtectedRoute>
          } />

          {/* Keep old route as redirect for compatibility */}
          <Route path="/submit-feedback" element={
            <Navigate to="/marketplace" replace />
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
