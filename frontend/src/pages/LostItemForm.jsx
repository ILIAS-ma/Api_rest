import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { lostItemService } from '../services/api'
import './LostItemForm.css'

const LostItemForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    foundAt: '',
    isClaimed: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEdit) {
      loadItem()
    }
  }, [id])

  const loadItem = async () => {
    try {
      const item = await lostItemService.getById(id)
      setFormData({
        name: item.name || '',
        description: item.description || '',
        foundAt: item.foundAt ? item.foundAt.split('T')[0] : '',
        isClaimed: item.isClaimed || false,
      })
    } catch (err) {
      setError('Erreur lors du chargement')
      console.error(err)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = {
        ...formData,
        foundAt: formData.foundAt ? `${formData.foundAt}T00:00:00` : null,
      }

      if (isEdit) {
        await lostItemService.update(id, data)
      } else {
        await lostItemService.create(data)
      }
      
      navigate('/lost-items')
    } catch (err) {
      console.error('Erreur complète:', err)
      console.error('Réponse API:', err.response?.data)
      
      let errorMessage = 'Erreur lors de l\'enregistrement'
      
      if (err.response?.data) {
        const data = err.response.data
        // Gérer les erreurs de validation Symfony/API Platform
        if (data.violations && Array.isArray(data.violations)) {
          errorMessage = data.violations.map(v => `${v.propertyPath}: ${v.message}`).join(', ')
        } else if (data['hydra:description']) {
          errorMessage = data['hydra:description']
        } else if (data.message) {
          errorMessage = data.message
        } else if (data['hydra:title']) {
          errorMessage = data['hydra:title']
        }
      }
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-container">
      <div className="form-card">
        <h1>{isEdit ? 'Modifier l\'objet' : 'Ajouter un objet perdu'}</h1>
        
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nom de l'objet *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Ex: Portefeuille noir"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Décrivez l'objet trouvé..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="foundAt">Date de découverte</label>
            <input
              type="date"
              id="foundAt"
              name="foundAt"
              value={formData.foundAt}
              onChange={handleChange}
            />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="isClaimed"
                checked={formData.isClaimed}
                onChange={handleChange}
              />
              Objet réclamé
            </label>
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/lost-items')} className="btn-cancel">
              Annuler
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LostItemForm

