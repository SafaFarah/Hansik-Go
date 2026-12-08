import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react';
import { toast } from 'react-toastify'

import './Navbar.css'
import { assets } from '../../assets/assets'

const Navbar = () => {

  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('token')

    toast.success('Signed out successfully')

    navigate('/login', { replace: true })
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <img
          src={assets.logo}
          alt="HansikGo logo"
          className="navbar-logo"
        />
      </Link>

      <div className="navbar-profile">
        <span className="profile-name">Admin</span>
        <button
          type="button"
          className="profile-button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open profile menu"
          aria-expanded={isOpen}
        >
          <img
            src={assets.profileImage}
            alt=""
            className="profile-image"
          />
        </button>
        {isOpen && (
          <div className="profile-dropdown">
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              <LogOut size={20} />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar