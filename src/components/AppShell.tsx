import { useState, type ReactNode } from 'react'
import { Activity, Award, Bell, BookOpen, Bot, ChevronRight, House, LogOut, Menu, Target, UserRound, X, Zap } from 'lucide-react'
import logo from '../assets/nt-academy-logo.png'
import type { Page, XpEvent } from '../types'
import type { DemoUser } from '../types/auth'

const navigation: { id: Page; label: string; icon: typeof House }[] = [
  { id: 'dashboard', label: 'หน้าหลัก', icon: House },
  { id: 'skills', label: 'คลังทักษะ', icon: BookOpen },
  { id: 'skill-gap', label: 'วิเคราะห์ Skill Gap', icon: Target },
  { id: 'learning-path', label: 'Smart Learning Path', icon: BookOpen },
  { id: 'learning-coach', label: 'NT AI Learning Coach', icon: Bot },
  { id: 'gamification', label: 'ภารกิจและรางวัล', icon: Award },
  { id: 'progress', label: 'ความก้าวหน้า', icon: Activity },
  { id: 'profile', label: 'โปรไฟล์ของฉัน', icon: UserRound },
]

export function AppShell({ page, setPage, xp, notifications, user, logout, children }: { page: Page; setPage: (page: Page) => void; xp: number; notifications: XpEvent[]; user: DemoUser; logout: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="เมนูหลัก">
      <div className="brand"><img src={logo} alt="NT Academy – National Telecom"/><span>7 NEW SKILLS</span></div>
      <div className="sidebar-label">LEARNING SPACE</div>
      <nav>{navigation.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setOpen(false) }}><Icon size={18}/><span>{item.label}</span>{page === item.id && <ChevronRight className="nav-chevron" size={15}/>}</button> })}</nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-pilot"><span className="pilot-dot"/><div><b>DEMO ACCOUNT</b><small>พื้นที่ทดลอง NT Academy</small></div></div>
      <div className="sidebar-foot">NATIONAL TELECOM · PILOT</div>
      <button className="icon-button sidebar-close" aria-label="ปิดเมนู" onClick={() => setOpen(false)}><X size={18}/></button>
    </aside>
    {open && <button className="scrim" aria-label="ปิดเมนู" onClick={() => setOpen(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" aria-label="เปิดเมนู" onClick={() => setOpen(true)}><Menu size={20}/></button>
        <div className="topbar-context"><span>NT ACADEMY</span><i>/</i><b>{navigation.find(item => item.id === page)?.label}</b></div>
        <div className="topbar-actions"><span className="demo-chip">DEMO MODE</span><div className="xp-chip"><Zap size={15} fill="currentColor"/><b>{xp.toLocaleString()} XP</b></div><div className="notification-wrap"><button className="icon-button notification-button" aria-label="การแจ้งเตือน" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(value => !value)}><Bell size={17}/>{notifications.length > 0 && <i/>}</button>{notificationsOpen && <div className="notification-pop"><b>การแจ้งเตือน</b>{notifications.length ? notifications.slice(0,3).map(event => <div className="notification-item" key={event.id}><span>{event.label}</span><strong>+{event.amount} XP</strong></div>) : <p>ยังไม่มีการแจ้งเตือน เริ่มเรียนบทเรียนเพื่อรับ XP และดูประวัติกิจกรรมที่นี่</p>}<button onClick={() => { setNotificationsOpen(false); setPage('gamification') }}>ดูภารกิจและรางวัล</button></div>}</div><button className="profile-chip" onClick={() => setPage('profile')}><span className="avatar">{user.name.slice(0, 1).toUpperCase()}</span><span><b>{user.name}</b><small>{user.email}</small></span></button><button className="logout-button" onClick={logout}><LogOut size={16}/><span>ออกจากระบบ</span></button></div>
      </header>
      <div className="page-content">{children}<footer className="footer"><span>© 2026 NT Academy · 7 New Skills</span><span>Empowering People. Building Digital Skills.</span></footer></div>
    </main>
  </div>
}
