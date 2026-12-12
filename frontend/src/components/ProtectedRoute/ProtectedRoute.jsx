import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useContext, useEffect } from 'react'
import { StoreContext } from '../../context/StoreContext'
import { isTokenValid } from '../../utils/auth'

const ProtectedRoute = () => {
    const { token, setShowLogin } = useContext(StoreContext)
    const location = useLocation()

    const allowed = Boolean(token && isTokenValid(token))

    useEffect(() => {
        if (!allowed) {
            setShowLogin(true)
        }
    }, [allowed, setShowLogin])

    if (!allowed) {
        return (
            <Navigate
                to="/"
                replace
                state={{ from: location }}
            />
        )
    }

    return <Outlet />
}

export default ProtectedRoute
