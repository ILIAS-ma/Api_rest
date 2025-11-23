import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { lostItemService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import './LostItemDetail.css'

const LostItemDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user } = useAuth()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadItem()
    if (location.state?.message) {
      setSuccess(location.state.message)
    }
  }, [id, location])

  const loadItem = async () => {
    try {
      setLoading(true)
      const data = await lostItemService.getById(id)
      setItem(data)
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement de l\'objet')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet objet ?')) {
      return
    }

    try {
      await lostItemService.delete(id)
      navigate('/lost-items')
    } catch (err) {
      setError('Erreur lors de la suppression')
      console.error(err)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifiée'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const canEdit = () => {
    return isAuthenticated && item?.author?.email === user?.email
  }

  const getStatusLabel = (status) => {
    return {
      'NON_CLAIMED': 'Non réclamé',
      'UNDER_REVIEW': 'En vérification',
      'RETURNED': 'Rendu',
      'REJECTED': 'Réclamation refusée',
    }[status] || 'Non réclamé'
  }

  const getStatusClass = (status) => {
    return {
      'NON_CLAIMED': 'unclaimed',
      'UNDER_REVIEW': 'under-review',
      'RETURNED': 'claimed',
      'REJECTED': 'rejected',
    }[status] || 'unclaimed'
  }

  if (loading) {
    return <div className="loading">Chargement...</div>
  }

  if (!item) {
    return <div className="error-message">Objet non trouvé</div>
  }

  return (
    <div className="item-detail">
      <Link to="/lost-items" className="back-link">← Retour à la liste</Link>
      
      <div className="detail-card">
        <div className="detail-header">
          <h1>{item.name}</h1>
          <span className={`status-badge ${getStatusClass(item.status)}`}>
            {getStatusLabel(item.status)}
          </span>
        </div>

        {item.description && (
          <div className="detail-section">
            <h3>Description</h3>
            <p>{item.description}</p>
          </div>
        )}

        <div className="detail-info">
          <div className="info-item">
            <strong>Date de découverte :</strong>
            <span>{formatDate(item.foundAt)}</span>
          </div>
          {item.author && (
            <div className="info-item">
              <strong>Déposé par :</strong>
              <span>{item.author.email}</span>
            </div>
          )}
        </div>

        {success && <div className="success-message">{success}</div>}

        <div className="detail-actions">
          {canEdit() && (
            <>
              <Link to={`/lost-items/${id}/edit`} className="btn-secondary">
                Modifier
              </Link>
              <button onClick={handleDelete} className="btn-danger">
                Supprimer
              </button>
            </>
          )}
          {isAuthenticated && item?.status === 'NON_CLAIMED' && (
            <Link to={`/lost-items/${id}/claim`} className="btn-primary">
              Réclamer cet objet
            </Link>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  )
}

export default LostItemDetail

