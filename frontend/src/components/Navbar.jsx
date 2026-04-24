import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <Link to="/dashboard" className="text-xl font-bold text-blue-600">
        InsightLoop
      </Link>
      <div className="flex items-center gap-6">
        {user?.role === 'seller' && (
          <>
            <Link to="/dashboard" className="text-sm text-gray-600 hover:text-blue-600">
              Dashboard
            </Link>
            <Link to="/products" className="text-sm text-gray-600 hover:text-blue-600">
              Products
            </Link>
          </>
        )}
        <span className="text-sm text-gray-400">{user?.email}</span>
        <button
          onClick={handleLogout}
          className="text-sm bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}