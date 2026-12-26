import { createContext, useContext } from 'react'

interface AuthContext {
  /** Set only when the server requires a login. */
  logout: (() => void) | null
}

export const Auth = createContext<AuthContext>({ logout: null })
export const useAuth = () => useContext(Auth)
