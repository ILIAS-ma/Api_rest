import React, { useState, useEffect } from 'react'
import { userService } from '../services/api'
import './Users.css'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await userService.getAll()
      setUsers(Array.isArray(data) ? data : data['hydra:member'] || [])
      setError('')
    } catch (err) {
      setError('Erreur lors du chargement des utilisateurs')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatRoles = (roles) => {
    if (!Array.isArray(roles)) return 'Utilisateur'
    if (roles.includes('ROLE_ADMIN')) return 'Administrateur'
    return 'Utilisateur'
  }

  if (loading) {
    return <div className="loading">Chargement...</div>
  }

  return (
    <div className="users">
      <h1>Gestion des utilisateurs</h1>
      
      {error && <div className="error-message">{error}</div>}

      <div className="users-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Nom d'utilisateur</th>
              <th>Rôle</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="4" className="no-data">Aucun utilisateur trouvé</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.email}</td>
                  <td>{user.username}</td>
                  <td>
                    <span className={`role-badge ${user.roles?.includes('ROLE_ADMIN') ? 'admin' : 'user'}`}>
                      {formatRoles(user.roles)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Users



