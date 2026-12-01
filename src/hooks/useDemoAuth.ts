import { useCallback, useEffect, useState } from 'react'
import { authenticateDemoAccount, clearDemoSession, ensureDemoAccount, persistDemoSession, readDemoSessionId, registerDemoAccount } from '../data/auth'
import type { DemoAccountRecord, DemoUser } from '../types/auth'
import { clearSkillGapPromptDismissal } from '../data/skillGap'

type AuthResult = { ok: boolean; message: string }

function asUser(account: DemoAccountRecord): DemoUser {
  return { id: account.id, name: account.name, email: account.email }
}

export function useDemoAuth() {
  const [user, setUser] = useState<DemoUser | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function initialize() {
      const accounts = await ensureDemoAccount()
      const storedId = readDemoSessionId()
      const account = accounts.find(item => item.id === storedId)
      if (account && !cancelled) setUser(asUser(account))
      if (!cancelled) setReady(true)
    }
    initialize().catch(() => { if (!cancelled) setReady(true) })
    return () => { cancelled = true }
  }, [])

  const register = useCallback((name: string, email: string, password: string, confirmPassword: string): Promise<AuthResult> => registerDemoAccount(name, email, password, confirmPassword), [])

  const login = useCallback(async (email: string, password: string, remember: boolean): Promise<AuthResult> => {
    try {
      const account = await authenticateDemoAccount(email, password)
      if (!account) return { ok: false, message: 'Email หรือ Password ไม่ถูกต้อง' }
      persistDemoSession(account.id, remember)
      setUser(asUser(account))
      return { ok: true, message: 'เข้าสู่ระบบสำเร็จ' }
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : 'ไม่สามารถเข้าสู่ระบบได้' }
    }
  }, [])

  const logout = useCallback(() => {
    if (user) clearSkillGapPromptDismissal(user.id)
    clearDemoSession()
    setUser(null)
  }, [user])

  return { user, ready, login, register, logout }
}
