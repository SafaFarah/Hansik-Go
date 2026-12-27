import { useState, useContext } from 'react'
import './LoginPopup.css'
import { X } from 'lucide-react'
import { MdVisibility, MdVisibilityOff } from 'react-icons/md'
import api from '../../services/api'
import { StoreContext } from '../../context/StoreContext'
import { useLocation, useNavigate } from 'react-router-dom'

const LoginPopup = ({ setShowLogin }) => {
  const [currentState, setCurrentState] = useState("Login")
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false);
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  })
  const { setToken } = useContext(StoreContext);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate()
  const location = useLocation()
  const redirectPath = location.state?.from
    ? {
      pathname: location.state.from.pathname,
      search: location.state.from.search || '',
      hash: location.state.from.hash || ''
    }
    : '/'
  const [forgotPassword, setForgotPassword] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')


  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const onForgotPasswordHandler = async (e) => {
    e.preventDefault()
    if (isLoading) return

    setIsLoading(true)
    setErrorMessage('')
    setSuccessMessage('')
    try {
      const response = await api.post('/user/forgot-password', {
        email: data.email
      })

      setSuccessMessage(response.data.message)

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    if (isLoading) return

    setIsLoading(true)
    setErrorMessage('')

    try {
      const response = await api.post(
        currentState === 'Login' ? '/user/login' : '/user/register',
        data
      )
      if (!response.data.success || !response.data.token) {
        setErrorMessage(response.data.message || 'Authentication failed.')
        return
      }
      const token = response.data.token
      localStorage.setItem('token', token)
      setToken(token)
      setShowLogin(false)
      navigate(redirectPath, { replace: true })

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Something went wrong.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const resetMessages = () => {
    setErrorMessage('')
    setSuccessMessage('')
  }

  return (
    <div className='login-popup'>
      <form onSubmit={forgotPassword ? onForgotPasswordHandler : onSubmitHandler} className='login-popup-container'>
        <div className="login-popup-title">
          <h2>{currentState}</h2>
          <button type="button" className="close-popup" disabled={isLoading} aria-label="Close login popup"
            onClick={() => setShowLogin(false)}>
            <X size={20} />
          </button>
        </div>

        <div className='login-popup-inputs'>
          {forgotPassword ? (
            <>
              <p>Enter your email address to receive a password reset link.</p>
              <input
                onChange={onChangeHandler} value={data.email} name="email" type="email" placeholder="Your email" required
              />
              {successMessage && (
                <p className="login-success">{successMessage}</p>
              )}
              {errorMessage && (
                <p className="login-error">{errorMessage}</p>
              )}
            </>
          ) : (
            <>
              {currentState === "Login" ? <></> : (
                <input onChange={onChangeHandler} value={data.name} name="name" type="text" placeholder="Your name" required
                />
              )}
              <input onChange={onChangeHandler} value={data.email} name="email" type="email" placeholder="Your email" required
              />
              <div className="password-input">
                <input onChange={onChangeHandler} value={data.password} name="password" type={showPassword ? "text" : "password"} placeholder="Password" required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <MdVisibilityOff /> : <MdVisibility />}
                </button>
              </div>

              {errorMessage && (
                <p className="login-error">{errorMessage}</p>
              )}
            </>
          )}
        </div>
        <button className="login-button" disabled={isLoading}>
          {isLoading
            ? 'Please wait...'
            : forgotPassword
              ? 'Send Reset Link'
              : currentState === 'Sign Up'
                ? 'Create Account'
                : 'Log in'
          }
        </button>
        {currentState === 'Login' && !forgotPassword && (
          <p className="forgot-password-link">
            <span onClick={() => {
              setForgotPassword(true)
              setData(prev => ({ ...prev, password: '' }))
              resetMessages()
            }}>
              Forgot password?
            </span>
          </p>
        )}
        {currentState === "Login" ? <></> :
          <div className='logn-popup-condition'>
            <input type='checkbox' required />
            <p>By continuing, I agree to the terms of use & privacy policy</p>
          </div>
        }
        {forgotPassword ? (
          <p>
            Remember your password?{' '}
            <span onClick={() => {
              setForgotPassword(false)
              setData(prev => ({ ...prev, password: '' }))
              resetMessages()
            }}>
              Back to Login
            </span>
          </p>
        ) : currentState === "Login" ? (
          <p>
            Create a new account?{' '}
            <span onClick={() => {
              setCurrentState('Sign Up')
              resetMessages()
            }}>
              Click here
            </span>
          </p>
        ) : (
          <p>
            Already have an account?{' '}
            <span onClick={() => {
              setCurrentState('Login')
              resetMessages()
            }}>
              Login here
            </span>
          </p>
        )}
      </form>
    </div>
  )
}
export default LoginPopup