import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { setUnauthorizedHandler, tokenStorage } from '../api/client.js'
import { AuthContext } from './authContext.js'

export default function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStorage.get())

  // Counts login/register attempts. A result is only used if no newer attempt (or logout)
  // happened while the request was in flight.
  const attemptRef = useRef(0)

  const saveToken = useCallback((newToken) => {
    tokenStorage.set(newToken)
    setToken(newToken)
  }, [])

  const login = useCallback(
    async (identifier, password) => {
      attemptRef.current += 1
      const attempt = attemptRef.current
      const data = await authApi.login(identifier, password)
      if (attempt === attemptRef.current) {
        saveToken(data.token)
      }
    },
    [saveToken],
  )

  const register = useCallback(
    async (details) => {
      attemptRef.current += 1
      const attempt = attemptRef.current
      const data = await authApi.register(details)
      if (attempt === attemptRef.current) {
        saveToken(data.token)
      }
    },
    [saveToken],
  )

  // Clears the session; ProtectedRoute then sends the user to the login page.
  const logout = useCallback(() => {
    attemptRef.current += 1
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
