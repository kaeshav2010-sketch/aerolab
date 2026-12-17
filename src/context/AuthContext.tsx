import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Ctx } from './authStore'
import type { User } from './authStore'

const KEY = 'aerolab_user'
const TOKEN_KEY = 'aerolab_token'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null } catch { return null }
  })
  const [token, setToken] = useState<string | null>(() => {
    try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
  })
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) localStorage.setItem(KEY, JSON.stringify(user))
    else localStorage.removeItem(KEY)
  }, [user])
  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  }, [token])

  // validate token on mount
  useEffect(() => {
    let alive = true
    if (!token) return
    ;(async () => {
      try {
        const r = await api.me()
        if (alive && r.ok) setUser(r.user)
      } catch {
        if (!alive) return
        setToken(null)
        setUser(null)
      }
    })()
    return () => { alive = false }
  }, []) // eslint-disable-line

  const sendOtp = async (email: string) => {
    setLoading(true)
    try {
      const r = await api.sendOtp(email)
      setPendingEmail(email)
      return { message: r.message, demo: r.demo }
    } finally { setLoading(false) }
  }

  const verifyOtp = async (email: string, otp: string) => {
    setLoading(true)
    try {
      const r = await api.verifyOtp(email, otp)
      if (r.ok && r.token) {
        setToken(r.token)
        setUser(r.user)
        setPendingEmail(null)
        return true
      }
      return false
    } finally { setLoading(false) }
  }

  const register = async (payload: { name?: string; email: string; password: string }) => {
    setLoading(true)
    try {
      const r = await api.register(payload)
      setToken(r.token)
      setUser(r.user)
      setPendingEmail(null)
    } finally { setLoading(false) }
  }

  const login = async (payload: { email: string; password: string }) => {
    setLoading(true)
    try {
      const r = await api.login(payload)
      setToken(r.token)
      setUser(r.user)
      setPendingEmail(null)
    } finally { setLoading(false) }
  }

  const creatorLogin = async (email: string, password: string) => {
    setLoading(true)
    try {
      const r = await api.creatorLogin(email, password)
      setToken(r.token)
      setUser(r.user)
    } finally { setLoading(false) }
  }

  const logout = () => { setUser(null); setToken(null); setPendingEmail(null) }

  return <Ctx.Provider value={{ user, token, pendingEmail, sendOtp, verifyOtp, register, login, creatorLogin, logout, loading }}>{children}</Ctx.Provider>
}
