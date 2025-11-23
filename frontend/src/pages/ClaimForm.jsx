import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { lostItemService } from '../services/api'
import api from '../services/api'
import './ClaimForm.css'

const ClaimForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [formData, setFormData] = useState({
    description: '',
    contactInfo: '',
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadItem()
  }, [id])

  const loadItem = async () => {
    try {
      const itemData = await lostItemService.getById(id)
      setItem(itemData)
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement de l\'objet')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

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
    setSubmitting(true)

    try {
      await api.post('/claim_requests', {
        lostItem: `/api/lost_items/${id}`,
        description: formData.description,
        contactInfo: formData.contactInfo,
      })
      
      navigate(`/lost-items/${id}`, {
        state: { message: 'Votre demande de réclamation a été envoyée. L\'administrateur va l\'examiner.' }
      })
    } catch (err) {
      console.error('Erreur complète:', err)
      const data = err.response?.data
      
      let errorMessage = 'Erreur lors de l\'envoi de la demande'
      if (data?.violations && Array.isArray(data.violations)) {
        errorMessage = data.violations.map(v => `${v.propertyPath}: ${v.message}`).join(', ')
      } else if (data?.['hydra:description']) {
        errorMessage = data['hydra:description']
      } else if (data?.message) {
        errorMessage = data.message
      }
      
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Chargement...</div>
  }

  if (!item) {
    return <div className="error-message">Objet non trouvé</div>
  }

  return (
    <div className="claim-form-container">
      <Link to={`/lost-items/${id}`} className="back-link">← Retour</Link>
      
      <div className="claim-form-card">
        <h1>Demander la réclamation de l'objet</h1>
        
        <div className="item-preview">
          <h3>{item.name}</h3>
          {item.description && <p>{item.description}</p>}
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="description">
              Décrivez pourquoi cet objet vous appartient *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              placeholder="Décrivez les caractéristiques de l'objet, où et quand vous l'avez perdu, etc."
            />
          </div>

          <div className="form-group">
            <label htmlFor="contactInfo">
              Informations de contact *
            </label>
            <input
              type="text"
              id="contactInfo"
              name="contactInfo"
              value={formData.contactInfo}
              onChange={handleChange}
              required
              placeholder="Email ou numéro de téléphone"
            />
            <small>Ces informations seront transmises au déclarant si votre demande est approuvée.</small>
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate(`/lost-items/${id}`)} className="btn-cancel">
              Annuler
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Envoi...' : 'Envoyer la demande'}
            </button>
          </div>
        </form>

        <div className="info-box">
          <p><strong>Note :</strong> Votre demande sera examinée par un administrateur. 
          Si elle est approuvée, vos coordonnées seront transmises au déclarant de l'objet.</p>
        </div>
      </div>
    </div>
  )
}

export default ClaimForm

