import React, { useState, useEffect } from 'react'
import api from '../services/api'
import './ClaimRequests.css'

const ClaimRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [reviewData, setReviewData] = useState({
    status: 'APPROVED',
    adminNotes: '',
  })

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const response = await api.get('/claim_requests')
      const data = Array.isArray(response.data) ? response.data : response.data['hydra:member'] || []
      setRequests(data)
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement des demandes')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async () => {
    if (!selectedRequest) return

    try {
      setError('')
      // API Platform nécessite application/merge-patch+json pour PATCH
      const response = await api.patch(`/claim_requests/${selectedRequest.id}`, {
        status: reviewData.status,
        adminNotes: reviewData.adminNotes || null,
      }, {
        headers: {
          'Content-Type': 'application/merge-patch+json',
        },
      })
      
      setSelectedRequest(null)
      setReviewData({ status: 'APPROVED', adminNotes: '' })
      loadRequests()
    } catch (err) {
      console.error('Erreur complète:', err)
      console.error('Réponse API:', err.response?.data)
      
      let errorMessage = 'Erreur lors de la mise à jour'
      
      if (err.response?.data) {
        const data = err.response.data
        if (data['hydra:description']) {
          errorMessage = data['hydra:description']
        } else if (data.message) {
          errorMessage = data.message
        } else if (data.violations && Array.isArray(data.violations)) {
          errorMessage = data.violations.map(v => `${v.propertyPath}: ${v.message}`).join(', ')
        }
      }
      
      setError(errorMessage)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusClass = (status) => {
    return {
      'PENDING': 'status-pending',
      'APPROVED': 'status-approved',
      'REJECTED': 'status-rejected',
    }[status] || ''
  }

  if (loading) {
    return <div className="loading">Chargement...</div>
  }

  return (
    <div className="claim-requests">
      <h1>Gestion des réclamations</h1>
      
      {error && <div className="error-message">{error}</div>}

      <div className="requests-grid">
        {requests.length === 0 ? (
          <div className="no-requests">Aucune demande de réclamation</div>
        ) : (
          requests.map((request) => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <h3>Objet : {request.lostItem?.name}</h3>
                <span className={`status-badge ${getStatusClass(request.status)}`}>
                  {request.status === 'PENDING' ? 'En attente' :
                   request.status === 'APPROVED' ? 'Approuvée' : 'Refusée'}
                </span>
              </div>
              
              <div className="request-info">
                <p><strong>Demandeur :</strong> {request.claimer?.email}</p>
                <p><strong>Contact :</strong> {request.contactInfo}</p>
                <p><strong>Date :</strong> {formatDate(request.createdAt)}</p>
              </div>

              <div className="request-description">
                <strong>Description :</strong>
                <p>{request.description}</p>
              </div>

              {request.adminNotes && (
                <div className="admin-notes">
                  <strong>Notes admin :</strong>
                  <p>{request.adminNotes}</p>
                </div>
              )}

              {request.status === 'PENDING' && (
                <button 
                  onClick={() => setSelectedRequest(request)}
                  className="btn-review"
                >
                  Examiner
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {selectedRequest && (
        <div className="modal-overlay" onClick={() => setSelectedRequest(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Examiner la réclamation</h2>
            
            <div className="review-form">
              <div className="form-group">
                <label>Décision *</label>
                <select
                  value={reviewData.status}
                  onChange={(e) => setReviewData({...reviewData, status: e.target.value})}
                >
                  <option value="APPROVED">Approuver</option>
                  <option value="REJECTED">Refuser</option>
                </select>
              </div>

              <div className="form-group">
                <label>Notes (optionnel)</label>
                <textarea
                  value={reviewData.adminNotes}
                  onChange={(e) => setReviewData({...reviewData, adminNotes: e.target.value})}
                  rows="4"
                  placeholder="Notes internes pour cette réclamation..."
                />
              </div>

              <div className="modal-actions">
                <button onClick={() => setSelectedRequest(null)} className="btn-cancel">
                  Annuler
                </button>
                <button onClick={handleReview} className="btn-primary">
                  Valider la décision
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClaimRequests

