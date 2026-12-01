import { useMemo, useState } from 'react'
import { Search, ArrowUpRight, Clock3, BookOpen, Check } from 'lucide-react'
import { skills } from '../data/skills'
import type { LearningProgress } from '../types'

export function SkillsPage({ progress, openSkill }: { progress: LearningProgress; openSkill: (id: number) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('ทั้งหมด')
  const filtered = useMemo(() => skills.filter(skill => `${skill.title} ${skill.thai} ${skill.description}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'ทั้งหมด' || (filter === 'เรียนแล้ว' ? progress.completed.includes(skill.id) : !progress.completed.includes(skill.id)))), [filter, progress.completed, query])
  return <div><header className="page-intro"><div><span className="eyebrow">THE SKILLS LIBRARY · 07 AREAS</span><h1>คลังทักษะดิจิทัล</h1><p>เลือกเส้นทางที่สนใจ แล้วเริ่มพัฒนาทีละบทเรียน</p></div><div className="library-count"><b>07</b><span>SKILL PATHS</span></div></header>
    <div className="library-toolbar"><label className="search-box"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="ค้นหาชื่อหรือหัวข้อทักษะ"/><kbd>ค้นหา</kbd></label><div className="filter-tabs">{['ทั้งหมด', 'ยังไม่เรียน', 'เรียนแล้ว'].map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div></div>
    <div className="skills-grid">{filtered.map((skill, index) => { const complete = progress.completed.includes(skill.id); const Icon = skill.icon; return <article className="skill-tile" key={skill.id} style={{ '--skill': skill.color } as React.CSSProperties}><div className="tile-top"><span>0{skill.id} <i>/ 07</i></span><span className={`tile-status ${complete ? 'complete' : ''}`}>{complete ? <><Check size={12}/> เรียนแล้ว</> : 'DEMO PATH'}</span></div><div className="tile-art"><span className="tile-glow"/><div className="tile-icon"><Icon size={28}/></div><b>0{skill.id}</b></div><div className="tile-body"><span className="skill-short">{skill.short}</span><h2>{skill.title}</h2><p>{skill.description}</p><div className="tile-meta"><span><BookOpen size={14}/> บทเรียนตัวอย่าง 1 บท</span><span><Clock3 size={14}/> {skill.minutes} นาทีโดยประมาณ</span></div><button className="tile-action" onClick={() => openSkill(skill.id)}>{complete ? 'ทบทวนบทเรียน' : 'ดูเส้นทางการเรียน'}<ArrowUpRight size={17}/></button></div></article> })}</div>
    {!filtered.length && <div className="empty-state"><Search size={28}/><b>ไม่พบรายการที่ตรงกับการค้นหา</b><span>ลองปรับคำค้นหรือเลือกตัวกรองอื่น</span></div>}
  </div>
}
