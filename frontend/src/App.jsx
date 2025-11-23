import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import LostItems from './pages/LostItems'
import LostItemForm from './pages/LostItemForm'
import LostItemDetail from './pages/LostItemDetail'
import Users from './pages/Users'
import ClaimForm from './pages/ClaimForm'
import ClaimRequests from './pages/ClaimRequests'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/lost-items" element={<LostItems />} />
              <Route path="/lost-items/:id" element={<LostItemDetail />} />
              <Route 
                path="/lost-items/new" 
                element={
                  <ProtectedRoute>
                    <LostItemForm />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/lost-items/:id/edit" 
                element={
                  <ProtectedRoute>
                    <LostItemForm />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/users" 
                element={
                  <ProtectedRoute requireAdmin>
                    <Users />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/lost-items/:id/claim" 
                element={
                  <ProtectedRoute>
                    <ClaimForm />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/claim-requests" 
                element={
                  <ProtectedRoute requireAdmin>
                    <ClaimRequests />
                  </ProtectedRoute>
                } 
              />
              <Route path="/" element={<Navigate to="/lost-items" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App

