import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import api from '../../services/api'

const ProtectedRoute = () => {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    const verifyAdmin = async () => {
      const token = localStorage.getItem('token')

      if (!token) {
        setStatus('unauthorized')
        return
      }
      try {
        await api.get('/api/admin/verify')
        setStatus('authorized')
      } catch (error) {
        localStorage.removeItem('token')
        setStatus('unauthorized')
      }
    }
    verifyAdmin()
  }, [])

  if (status === 'checking') {
    return <div className="auth-loading">Verifying access...</div>
  }

  if (status === 'unauthorized') {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute