import React, { createContext, useState, useEffect, useContext } from 'react'
import { authService } from '../services/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password)
      
      // Le token doit être dans data.token
      const token = data?.token || data
      
      if (!token || typeof token !== 'string') {
        console.error('Format de réponse invalide:', data)
        return { 
          success: false, 
          error: 'Token non reçu de l\'API. Format de réponse invalide.' 
        }
      }
      
      // Nettoyer le token (enlever les espaces, etc.)
      const cleanToken = token.trim()
      
      if (!cleanToken) {
        return { 
          success: false, 
          error: 'Token vide reçu de l\'API' 
        }
      }
      
      localStorage.setItem('token', cleanToken)
      const userData = { email, username: email.split('@')[0] }
      localStorage.setItem('user', JSON.stringify(userData))
      setUser(userData)
      
      // Log en développement
      if (import.meta.env.DEV) {
        console.log('✅ Connexion réussie, token stocké:', cleanToken.substring(0, 20) + '...')
      }
      
      return { success: true }
    } catch (error) {
      console.error('Erreur de connexion:', error)
      console.error('Détails de l\'erreur:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        request: error.request
      })
      
      let errorMessage = 'Erreur de connexion'
      
      if (error.response) {
        // Erreur HTTP avec réponse
        const status = error.response.status
        const data = error.response.data
        
        if (status === 401) {
          errorMessage = 'Email ou mot de passe incorrect'
        } else if (data?.message) {
          errorMessage = data.message
        } else if (data?.['hydra:description']) {
          errorMessage = data['hydra:description']
        } else if (status === 500) {
          errorMessage = 'Erreur serveur. Vérifiez que le backend est démarré.'
        } else if (status === 404) {
          errorMessage = 'Endpoint de connexion non trouvé. Vérifiez la configuration.'
        }
      } else if (error.request) {
        // Requête envoyée mais pas de réponse
        errorMessage = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré sur http://localhost:8000'
      } else {
        // Erreur de configuration
        errorMessage = error.message || 'Erreur de connexion'
      }
      
      return { 
        success: false, 
        error: errorMessage
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const isAdmin = () => {
    // Pour simplifier, on vérifie si l'email contient 'admin'
    // En production, il faudrait vérifier les rôles depuis le token JWT
    return user?.email?.includes('admin')
  }

  const value = {
    user,
    login,
    logout,
    isAdmin: isAdmin(),
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

