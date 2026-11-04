import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, onLoggedOut } from './api.js'
import { ErrorNotice, Spinner } from './components/Feedback.jsx'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  // undefined until the server says whether this browser is logged in.
  const [user, setUser] = useState(undefined)
  const [error, setError] = useState(null)

  const loadSession = useCallback(() => {
    setError(null)
    api('/session')
      .then((data) => setUser(data.user))
      .catch(setError)
  }, [])

  useEffect(() => {
    onLoggedOut(() => setUser(null))
    loadSession()
  }, [loadSession])

  if (user === undefined) {
    return (
      <main className="boot">
        {error ? (
          <ErrorNotice error={error} onRetry={loadSession} />
        ) : (
          <Spinner label="Opening Campus Pool…" />
        )}
      </main>
    )
  }

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>
}
