import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import './Register.css'

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas')
      return
    }

    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères')
      return
    }

    setLoading(true)

    try {
      const response = await api.post('/users', {
        email: formData.email,
        username: formData.username,
        password: formData.password,
      })

      // Inscription réussie, rediriger vers la page de connexion
      navigate('/login', { 
        state: { message: 'Inscription réussie ! Vous pouvez maintenant vous connecter.' }
      })
    } catch (err) {
      let errorMessage = 'Erreur lors de l\'inscription'
      
      // Gérer les erreurs de validation Symfony/API Platform
      if (err.response?.data) {
        const data = err.response.data
        
        // Erreur de violation d'unicité (email déjà utilisé)
        if (data['hydra:description']) {
          errorMessage = data['hydra:description']
        } else if (data.message) {
          errorMessage = data.message
        } else if (data['hydra:title'] === 'An error occurred') {
          // Extraire le message d'erreur des violations
          if (data.violations && Array.isArray(data.violations)) {
            errorMessage = data.violations.map(v => v.message).join(', ')
          } else if (data['hydra:description']) {
            errorMessage = data['hydra:description']
          }
        }
        
        // Vérifier si c'est une erreur d'email déjà utilisé
        if (errorMessage.toLowerCase().includes('email') && 
            (errorMessage.toLowerCase().includes('déjà') || 
             errorMessage.toLowerCase().includes('already') ||
             errorMessage.toLowerCase().includes('unique'))) {
          errorMessage = 'Cet email est déjà utilisé. Veuillez utiliser un autre email ou vous connecter.'
        }
      }
      
      setError(errorMessage)
      console.error('Erreur inscription:', err.response?.data || err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <div className="register-card">
        <h1>Inscription</h1>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="votre@email.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="username">Nom d'utilisateur *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="john_doe"
              minLength="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Minimum 8 caractères"
              minLength="8"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="Répétez le mot de passe"
              minLength="8"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Inscription...' : 'S\'inscrire'}
          </button>
        </form>

        <div className="register-footer">
          <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
        </div>
      </div>
    </div>
  )
}

export default Register

