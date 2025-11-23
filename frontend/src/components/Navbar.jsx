import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/lost-items" className="navbar-brand">
          🎒 Lost & Found
        </Link>
        <div className="navbar-menu">
          <Link to="/lost-items" className="navbar-link">
            Objets perdus
          </Link>
          {user && (
            <>
              <Link to="/lost-items/new" className="navbar-link">
                Ajouter un objet
              </Link>
              {isAdmin && (
                <>
                  <Link to="/users" className="navbar-link">
                    Utilisateurs
                  </Link>
                  <Link to="/claim-requests" className="navbar-link">
                    Réclamations
                  </Link>
                </>
              )}
              <div className="navbar-user">
                <span className="navbar-username">{user.email}</span>
                <button onClick={handleLogout} className="navbar-logout">
                  Déconnexion
                </button>
              </div>
            </>
          )}
          {!user && (
            <>
              <Link to="/login" className="navbar-link">
                Connexion
              </Link>
              <Link to="/register" className="navbar-link">
                Inscription
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar

