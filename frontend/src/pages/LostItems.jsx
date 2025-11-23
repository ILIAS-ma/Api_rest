import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { lostItemService } from '../services/api'
import './LostItems.css'

const LostItems = () => {
  const [items, setItems] = useState([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [filtering, setFiltering] = useState(false) // État séparé pour le filtrage
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    name: '',
    isClaimed: '', // Vide = tous, 'false' = non réclamé, 'true' = réclamé
  })
  const isInitialMount = useRef(true)

  // Charger les données au montage du composant (une seule fois)
  useEffect(() => {
    loadItems(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Recharger quand les filtres changent (avec debounce amélioré)
  useEffect(() => {
    // Ignorer le premier rendu (déjà géré par l'autre useEffect)
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    
    // Debounce pour éviter trop de requêtes lors de la saisie
    setFiltering(true) // Indicateur subtil de filtrage
    const timeoutId = setTimeout(() => {
      loadItems(false) // false = ce n'est pas le chargement initial
    }, 500) // Augmenté à 500ms pour une meilleure expérience

    return () => {
      clearTimeout(timeoutId)
      setFiltering(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  const loadItems = async (isInitial = false) => {
    try {
      if (isInitial) {
        setInitialLoading(true)
      } else {
        setFiltering(true)
      }
      
      // Nettoyer les filtres vides
      const cleanFilters = {}
      if (filters.name && filters.name.trim()) {
        cleanFilters.name = filters.name.trim()
      }
      // Seulement ajouter isClaimed si une valeur est sélectionnée
      if (filters.isClaimed !== '') {
        cleanFilters.isClaimed = filters.isClaimed === 'true'
      }
      
      const data = await lostItemService.getAll(cleanFilters)
      setItems(Array.isArray(data) ? data : data['hydra:member'] || [])
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement des objets')
      console.error(err)
    } finally {
      if (isInitial) {
        setInitialLoading(false)
      } else {
        setFiltering(false)
      }
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || ''
    }))
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Non spécifiée'
    return new Date(dateString).toLocaleDateString('fr-FR')
  }


  if (initialLoading) {
    return <div className="loading">Chargement...</div>
  }

  return (
    <div className="lost-items">
      <div className="page-header">
        <h1>Objets perdus</h1>
        <Link to="/lost-items/new" className="btn-primary">
          + Ajouter un objet
        </Link>
      </div>

      <div className="filters">
        <div className="filter-input-wrapper">
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={filters.name}
            onChange={(e) => handleFilterChange('name', e.target.value)}
            className="filter-input"
          />
          {filtering && <span className="filtering-indicator">⏳</span>}
        </div>
        <select
          value={filters.isClaimed}
          onChange={(e) => handleFilterChange('isClaimed', e.target.value)}
          className="filter-select"
        >
          <option value="">Tous</option>
          <option value="false">Non réclamé</option>
          <option value="true">Réclamé</option>
        </select>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="items-grid">
        {items.length === 0 ? (
          <div className="no-items">Aucun objet trouvé</div>
        ) : (
          items.map((item) => (
            <Link to={`/lost-items/${item.id}`} key={item.id} className="item-card">
              <div className="item-header">
                <h3>{item.name}</h3>
                <span className={`status-badge ${item.isClaimed ? 'claimed' : 'unclaimed'}`}>
                  {item.isClaimed ? '✓ Réclamé' : 'Non réclamé'}
                </span>
              </div>
              {item.description && (
                <p className="item-description">{item.description}</p>
              )}
              <div className="item-footer">
                <span className="item-date">Trouvé le {formatDate(item.foundAt)}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export default LostItems

