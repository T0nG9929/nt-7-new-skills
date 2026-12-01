import { useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react'
import logo from '../assets/nt-academy-logo.png'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../data/auth'

type Props = {
  login: (email: string, password: string, remember: boolean) => Promise<{ ok: boolean; message: string }>
  register: (name: string, email: string, password: string, confirm: string) => Promise<{ ok: boolean; message: string }>
}

export function AuthPage({ login, register }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [busy, setBusy] = useState(false)

  function switchMode(next: 'login' | 'register') {
    setMode(next); setMessage(''); setSuccess(false); setPassword(''); setConfirm('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setMessage(''); setSuccess(false)
    const result = mode === 'login' ? await login(email, password, remember) : await register(name, email, password, confirm)
    setBusy(false); setMessage(result.message); setSuccess(result.ok)
    if (mode === 'register' && result.ok) { setMode('login'); setPassword(''); setConfirm('') }
  }

  async function useDemo() {
    setBusy(true); setEmail(DEMO_EMAIL); setPassword(DEMO_PASSWORD)
    const result = await login(DEMO_EMAIL, DEMO_PASSWORD, true)
    setBusy(false); setMessage(result.message); setSuccess(result.ok)
  }

  return <main className="auth-page"><div className="auth-decoration auth-decoration-one"/><div className="auth-decoration auth-decoration-two"/>
    <section className="auth-card"><div className="auth-brand"><img src={logo} alt="NT Academy"/><span>7 NEW SKILLS · DIGITAL LEARNING</span></div>
      <div className="auth-welcome"><span className="auth-kicker"><Sparkles size={15}/> NT ACADEMY LEARNING SPACE</span><h1>{mode === 'login' ? 'ยินดีต้อนรับกลับ' : 'เริ่มต้นเส้นทางเรียนรู้'}</h1><p>{mode === 'login' ? 'เข้าสู่ระบบ Demo เพื่อเรียนรู้และติดตามความก้าวหน้าของคุณ' : 'สร้างบัญชีทดลองเพื่อบันทึกการเรียนรู้แยกตามบัญชี'}</p></div>
      <div className="auth-tabs" role="tablist" aria-label="เลือกเข้าสู่ระบบหรือสมัครสมาชิก"><button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>เข้าสู่ระบบ</button><button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>สมัครสมาชิก</button></div>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'register' && <label>ชื่อที่แสดง<span className="auth-input"><UserRound size={17}/><input autoComplete="name" required minLength={2} value={name} onChange={event => setName(event.target.value)} placeholder="ชื่อของคุณ"/></span></label>}
        <label>Email<span className="auth-input"><Mail size={17}/><input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com"/></span></label>
        <label>Password<span className="auth-input"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 8 : undefined} required value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัวอักษร' : 'กรอกรหัสผ่าน'}/><button type="button" className="auth-show-password" aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span></label>
        {mode === 'register' && <label>ยืนยัน Password<span className="auth-input"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={confirm} onChange={event => setConfirm(event.target.value)} placeholder="กรอกรหัสผ่านอีกครั้ง"/></span></label>}
        {mode === 'login' && <label className="remember-control"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}/><span>จดจำการเข้าสู่ระบบบนอุปกรณ์นี้</span></label>}
        {message && <div className={`auth-message ${success ? 'success' : 'error'}`} role="status">{success && <CheckCircle2 size={17}/>}<span>{message}</span></div>}
        <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'กำลังดำเนินการ…' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สร้างบัญชี Demo'}<ArrowRight size={18}/></button>
      </form>
      {mode === 'login' && <div className="demo-access"><div><span className="demo-access-icon"><BookOpen size={17}/></span><span><b>ทดลองใช้งาน Demo</b><small>Email: {DEMO_EMAIL}<br/>Password: {DEMO_PASSWORD}</small></span></div><button type="button" onClick={useDemo} disabled={busy}>เข้าใช้ Demo <ArrowRight size={15}/></button></div>}
      <p className="auth-disclaimer"><LockKeyhole size={14}/> Demo Authentication สำหรับต้นแบบเท่านั้น · ไม่มี Backend หรือการยืนยันตัวตนจริง</p>
    </section>
    <footer className="auth-footer">© 2026 NT Academy · 7 New Skills <span>เรียนรู้วันนี้ เติบโตได้ทุกวัน</span></footer>
  </main>
}
