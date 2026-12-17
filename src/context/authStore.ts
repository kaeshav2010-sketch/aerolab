import { createContext, useContext } from 'react'
import type { ApiUser } from '../lib/api'

export type User = ApiUser
export type AuthCtx = {
  user: User | null
  token: string | null
  pendingEmail: string | null
  sendOtp: (email: string) => Promise<{ message: string; demo?: boolean }>
  verifyOtp: (email: string, otp: string) => Promise<boolean>
  register: (payload: { name?: string; email: string; password: string }) => Promise<void>
  login: (payload: { email: string; password: string }) => Promise<void>
  creatorLogin: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
}

export const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx)

export const useAuth = () => useContext(Ctx)
