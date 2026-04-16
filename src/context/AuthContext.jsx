import React, { createContext, useContext, useState } from 'react'

const AuthCtx = createContext(null)

// ── helpers ───────────────────────────────────────
function getUsers() {
  try { return JSON.parse(localStorage.getItem('le_users') || '[]') } catch { return [] }
}
function saveUsers(users) {
  localStorage.setItem('le_users', JSON.stringify(users))
}

// Seed demo accounts if storage is empty
function seedDemoAccounts() {
  const existing = getUsers()
  if (existing.length > 0) return
  saveUsers([
    { email: 'admin@logistics.com', password: 'admin123', name: 'Admin User',  role: 'manager', createdAt: new Date().toISOString() },
    { email: 'demo@logistics.com',  password: 'demo',     name: 'Demo User',   role: 'viewer',  createdAt: new Date().toISOString() },
  ])
}
seedDemoAccounts()

// ── provider ──────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('le_user')) } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  /* LOGIN */
  const login = async (email, password) => {
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 600))
    const users = getUsers()
    const found = users.find(
      u => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
    )
    setLoading(false)
    if (!found) { setError('auth.errInvalid'); return false }
    const userData = { email: found.email, name: found.name, role: found.role }
    localStorage.setItem('le_user', JSON.stringify(userData))
    setUser(userData)
    return true
  }

  /* REGISTER */
  const register = async ({ email, password, confirmPassword, name, company }) => {
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 600))

    // Validation
    if (!email.trim() || !password || !name.trim()) {
      setLoading(false); setError('auth.errRequired'); return false
    }
    if (password.length < 6) {
      setLoading(false); setError('auth.errPassLen'); return false
    }
    if (password !== confirmPassword) {
      setLoading(false); setError('auth.errPassMatch'); return false
    }

    const users = getUsers()
    const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim())
    if (exists) {
      setLoading(false); setError('auth.errEmailExists'); return false
    }

    const newUser = {
      email:     email.toLowerCase().trim(),
      password,
      name:      name.trim(),
      company:   company?.trim() || '',
      role:      'viewer',
      createdAt: new Date().toISOString(),
    }
    saveUsers([...users, newUser])
    setLoading(false)
    return true
  }

  /* LOGOUT */
  const logout = () => {
    localStorage.removeItem('le_user')
    setUser(null)
    setError('')
  }

  const clearError = () => setError('')

  return (
    <AuthCtx.Provider value={{ user, loading, error, login, register, logout, clearError }}>
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
