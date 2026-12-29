import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { setUnauthorizedHandler, tokenStorage } from '../api/client.js'
import { AuthContext } from './authContext.js'

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get())

  const saveToken = useCallback((newToken) => {
    tokenStorage.set(newToken)
    setToken(newToken)
  }, [])

  const login = useCallback(
    async (identifier, password) => {
      const data = await authApi.login(identifier, password)
      saveToken(data.token)
    },
    [saveToken],
  )

  const register = useCallback(
    async (details) => {
      const data = await authApi.register(details)
      saveToken(data.token)
    },
    [saveToken],
  )

  // Clears the session; ProtectedRoute then sends the user to the login page.
  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
  }, [])

  // An expired or invalid token ends the session automatically.
  useEffect(() => {
    setUnauthorizedHandler(logout)
    return () => setUnauthorizedHandler(() => {})
  }, [logout])

  const value = useMemo(
    () => ({ isAuthenticated: Boolean(token), login, register, logout }),
    [token, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
