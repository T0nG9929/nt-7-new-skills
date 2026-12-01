import type { DemoAccountRecord } from '../types/auth'

export const AUTH_ACCOUNTS_KEY = 'nt-academy-demo-accounts-v1'
export const AUTH_LOCAL_SESSION_KEY = 'nt-academy-demo-user-v1'
export const AUTH_TAB_SESSION_KEY = 'nt-academy-demo-user-session-v1'
export const DEMO_EMAIL = 'learner@ntacademy.demo'
export const DEMO_PASSWORD = 'NTacademy7!'
const PBKDF2_ITERATIONS = 120_000

function toBase64(bytes: Uint8Array) {
  let binary = ''
  bytes.forEach(byte => { binary += String.fromCharCode(byte) })
  return btoa(binary)
}

async function derivePasswordHash(password: string, salt: Uint8Array<ArrayBuffer>) {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto API ใช้งานไม่ได้ในสภาพแวดล้อมนี้')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256)
  return toBase64(new Uint8Array(bits))
}

export async function createPasswordRecord(password: string) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)))
  const salt = toBase64(saltBytes)
  return { salt, passwordHash: await derivePasswordHash(password, saltBytes) }
}

export async function verifyPassword(password: string, account: DemoAccountRecord) {
  const salt = Uint8Array.from(atob(account.salt), character => character.charCodeAt(0)) as Uint8Array<ArrayBuffer>
  const candidate = await derivePasswordHash(password, salt)
  if (candidate.length !== account.passwordHash.length) return false
  let mismatch = 0
  for (let index = 0; index < candidate.length; index++) mismatch |= candidate.charCodeAt(index) ^ account.passwordHash.charCodeAt(index)
  return mismatch === 0
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function readDemoSessionId() {
  return localStorage.getItem(AUTH_LOCAL_SESSION_KEY) ?? sessionStorage.getItem(AUTH_TAB_SESSION_KEY)
}

export function persistDemoSession(id: string, remember: boolean) {
  if (remember) {
    localStorage.setItem(AUTH_LOCAL_SESSION_KEY, id)
    sessionStorage.removeItem(AUTH_TAB_SESSION_KEY)
  } else {
    localStorage.removeItem(AUTH_LOCAL_SESSION_KEY)
    sessionStorage.setItem(AUTH_TAB_SESSION_KEY, id)
  }
}

export function clearDemoSession() {
  localStorage.removeItem(AUTH_LOCAL_SESSION_KEY)
  sessionStorage.removeItem(AUTH_TAB_SESSION_KEY)
}

export function getDemoAccounts(): DemoAccountRecord[] {
  try { return JSON.parse(localStorage.getItem(AUTH_ACCOUNTS_KEY) ?? '[]') as DemoAccountRecord[] } catch { return [] }
}

export async function ensureDemoAccount() {
  const accounts = getDemoAccounts()
  if (accounts.some(account => account.email === DEMO_EMAIL)) return accounts
  const credentials = await createPasswordRecord(DEMO_PASSWORD)
  const demo: DemoAccountRecord = { id: 'demo-learner', name: 'NT Learner', email: DEMO_EMAIL, ...credentials, createdAt: new Date().toISOString() }
  const next = [...accounts, demo]
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(next))
  return next
}

export async function registerDemoAccount(name: string, email: string, password: string, confirmPassword: string): Promise<{ ok: boolean; message: string }> {
  const normalizedName = name.trim()
  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedName.length < 2) return { ok: false, message: 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร' }
  if (!isValidEmail(normalizedEmail)) return { ok: false, message: 'รูปแบบ Email ไม่ถูกต้อง' }
  if (password.length < 8) return { ok: false, message: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' }
  if (password !== confirmPassword) return { ok: false, message: 'ยืนยันรหัสผ่านไม่ตรงกัน' }
  const accounts = getDemoAccounts()
  if (accounts.some(account => account.email.toLowerCase() === normalizedEmail)) return { ok: false, message: 'Email นี้มีบัญชีแล้ว กรุณาเข้าสู่ระบบ' }
  try {
    const credentials = await createPasswordRecord(password)
    const account: DemoAccountRecord = { id: crypto.randomUUID(), name: normalizedName, email: normalizedEmail, ...credentials, createdAt: new Date().toISOString() }
    localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify([...accounts, account]))
    return { ok: true, message: 'สมัครสมาชิก Demo สำเร็จ กรุณาเข้าสู่ระบบ' }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : 'ไม่สามารถสร้างบัญชี Demo ได้' }
  }
}

export async function authenticateDemoAccount(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  if (!isValidEmail(normalizedEmail) || !password) return null
  const account = getDemoAccounts().find(item => item.email.toLowerCase() === normalizedEmail)
  if (!account || !await verifyPassword(password, account)) return null
  return account
}
