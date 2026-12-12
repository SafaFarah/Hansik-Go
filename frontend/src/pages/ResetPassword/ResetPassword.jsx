import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import './ResetPassword.css'

const ResetPassword = () => {
    const { token } = useParams()
    const navigate = useNavigate()

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()

        setErrorMessage('')
        setSuccessMessage('')


        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match.')
            return
        }

        try {
            setIsLoading(true)

            const response = await api.post(
                `/user/reset-password/${token}`,
                { password }
            )

            setSuccessMessage(response.data.message)

            setTimeout(() => {
                navigate('/')
            }, 2000)

        } catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                'Unable to reset password. Please try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="reset-password">
            <form
                onSubmit={handleSubmit}
                className="reset-password-form"
            >
                <h2>Reset Password</h2>

                <p>Enter your new password below.</p>

                <input
                    type="password"
                    placeholder="New password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                />

                <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                />

                {errorMessage && (
                    <p className="reset-error">{errorMessage}</p>
                )}

                {successMessage && (
                    <p className="reset-success">{successMessage}</p>
                )}

                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Updating...' : 'Reset Password'}
                </button>
            </form>
        </div>
    )
}

export default ResetPassword
