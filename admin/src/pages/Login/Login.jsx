
import { useState } from 'react'
import './Login.css'
import { MdVisibility, MdVisibilityOff } from 'react-icons/md'
import api from '../../services/api'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [data, setData] = useState({
    email: '',
    password: ''
  })

  const [errorMessage, setErrorMessage] = useState('')

  const navigate = useNavigate()

  const onChangeHandler = (e) => {
    const { name, value } = e.target

    setData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()

    setIsLoading(true)
    setErrorMessage('')

    try {
      // Login
      const response = await api.post('/user/login', data)

      const token = response.data.token

      localStorage.setItem('token', token)

      // Verify admin access
      await api.get('/admin/verify')
      navigate('/admin', { replace: true })

    } catch (error) {
      localStorage.removeItem('token')

      setErrorMessage(
        error.response?.data?.message ||
        'Something went wrong.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login">
      <form onSubmit={onSubmitHandler} className="login-container">

        <div className="login-header">
          <h1>HansikGo</h1>
          <h2>Admin Portal</h2>
          <p>
            Sign in to manage your store, orders, and food items.
          </p>
        </div>

        <div className="login-inputs">
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              onChange={onChangeHandler}
              value={data.email}
              name="email"
              type="email"
              placeholder="Enter your admin email"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>

            <div className="password-input">
              <input
                id="password"
                onChange={onChangeHandler}
                value={data.password}
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword
                  ? <MdVisibilityOff />
                  : <MdVisibility />
                }
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="login-error">
              {errorMessage}
            </p>
          )}
        </div>

        <button className="submit-button" type="submit" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>

        <div className="login-footer">
          <p>
            <span>ⓘ</span> Authorized administrators only.
          </p>
        </div>

      </form>
    </div>
  )
}

export default Login
