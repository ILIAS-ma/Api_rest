import axios from 'axios'

// Utiliser le proxy Vite en développement, URL directe en production
const API_URL = import.meta.env.DEV 
  ? '/api'  // Proxy Vite
  : 'http://localhost:8000/api'  // URL directe en production

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      // Nettoyer le token et s'assurer qu'il n'y a pas d'espaces
      const cleanToken = token.trim()
      config.headers.Authorization = `Bearer ${cleanToken}`
      
      // Log en développement pour déboguer
      if (import.meta.env.DEV) {
        console.log('🔐 Token envoyé:', cleanToken.substring(0, 20) + '...')
        console.log('📤 Requête:', config.method?.toUpperCase(), config.url)
      }
    } else {
      // Log si pas de token
      if (import.meta.env.DEV) {
        console.warn('⚠️ Aucun token trouvé pour la requête:', config.method?.toUpperCase(), config.url)
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Ne pas rediriger si on est déjà sur la page de login
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authService = {
  login: async (email, password) => {
    // Utiliser axios directement pour le login (pas de token encore, pas d'intercepteur)
    const loginApi = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      }
    })
    const response = await loginApi.post('/login', { email, password })
    return response.data
  },
}

export const lostItemService = {
  getAll: async (filters = {}) => {
    // Nettoyer les paramètres vides et itemsPerPage/page (gérés par API Platform)
    const cleanParams = {}
    Object.keys(filters).forEach(key => {
      const value = filters[key]
      // Inclure les valeurs booléennes (true/false) et les valeurs non vides
      if ((typeof value === 'boolean' || (value !== '' && value !== null && value !== undefined)) && !['itemsPerPage', 'page'].includes(key)) {
        cleanParams[key] = value
      }
    })
    const params = new URLSearchParams(cleanParams).toString()
    const response = await api.get(`/lost_items${params ? `?${params}` : ''}`)
    return response.data
  },
  getById: async (id) => {
    const response = await api.get(`/lost_items/${id}`)
    return response.data
  },
  create: async (data) => {
    const response = await api.post('/lost_items', data)
    return response.data
  },
  update: async (id, data) => {
    // API Platform nécessite application/merge-patch+json pour PATCH
    const response = await api.patch(`/lost_items/${id}`, data, {
      headers: {
        'Content-Type': 'application/merge-patch+json',
      },
    })
    return response.data
  },
  delete: async (id) => {
    await api.delete(`/lost_items/${id}`)
  },
}

export const userService = {
  getAll: async () => {
    const response = await api.get('/users')
    return response.data
  },
  getById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },
}

export const claimRequestService = {
  getAll: async () => {
    const response = await api.get('/claim_requests')
    return response.data
  },
  getById: async (id) => {
    const response = await api.get(`/claim_requests/${id}`)
    return response.data
  },
  create: async (data) => {
    const response = await api.post('/claim_requests', data)
    return response.data
  },
  update: async (id, data) => {
    // API Platform nécessite application/merge-patch+json pour PATCH
    const response = await api.patch(`/claim_requests/${id}`, data, {
      headers: {
        'Content-Type': 'application/merge-patch+json',
      },
    })
    return response.data
  },
}

export default api

