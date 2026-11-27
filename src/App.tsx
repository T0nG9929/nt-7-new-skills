import { useMemo, useState } from 'react'
import {
  Activity, Award, BarChart3, Bell, BookOpen, ChevronRight, CircleHelp, Clock3,
  Flame, Gamepad2, GraduationCap, Home, LockKeyhole, Menu, Play, Search,
  Settings2, ShieldCheck, Sparkles, Star, Target, Trophy, X, Zap, CheckCircle2,
  ArrowLeft, Medal, Users, ChartNoAxesCombined
} from 'lucide-react'
import { skills, missions, type Skill } from './data/skills'

type Page = 'home' | 'skills' | 'missions' | 'achievements' | 'leaderboard'
type UserProgress = { xp: number; completed: number[]; badges: number[]; quizzes: number; explored: number[] }

const initialProgress: UserProgress = { xp: 2450, completed: [], badges: [1, 5], quizzes: 0, explored: [1] }

function App() {
  const [page, setPage] = useState<Page>('home')
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null)
  const [showLesson, setShowLesson] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [progress, setProgress] = useState<UserProgress>(initialProgress)
  const [search, setSearch] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [toast, setToast] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)

  const completedCount = progress.completed.length
  const level = Math.floor(progress.xp / 500) + 1
  const levelProgress = (progress.xp % 500) / 5
  const filteredSkills = useMemo(() => skills.filter(s => `${s.title} ${s.thai}`.toLowerCase().includes(search.toLowerCase())), [search])

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const openSkill = (skill: Skill) => {
    setActiveSkill(skill); setShowLesson(false); setSelectedAnswer(null); setSubmitted(false)
    setProgress(p => ({ ...p, explored: p.explored.includes(skill.id) ? p.explored : [...p.explored, skill.id] }))
  }
  const finishLesson = () => {
    if (!activeSkill) return
    if (!progress.completed.includes(activeSkill.id)) {
      setProgress(p => ({ ...p, xp: p.xp + 100, completed: [...p.completed, activeSkill.id] }))
      notify('ยอดเยี่ยม! คุณได้รับ 100 XP')
    } else notify('คุณเรียนบทเรียนนี้ครบแล้ว')
    setShowLesson(false); setActiveSkill(null)
  }
  const submitQuiz = () => {
    if (selectedAnswer === null || !activeSkill) return
    setSubmitted(true)
    if (selectedAnswer === activeSkill.correct) {
      setProgress(p => ({ ...p, xp: p.xp + 30, quizzes: p.quizzes + 1 }))
      notify('ตอบถูกต้อง! รับเพิ่ม 30 XP')
    } else notify('ยังไม่ถูกต้อง ลองอ่านคำอธิบายแล้วทบทวนอีกครั้ง')
  }

  const navItems = [
    { id: 'home' as Page, label: 'ภาพรวม', icon: Home },
    { id: 'skills' as Page, label: 'สำรวจ 7 Skills', icon: GraduationCap },
    { id: 'missions' as Page, label: 'ภารกิจของฉัน', icon: Target },
    { id: 'achievements' as Page, label: 'ความสำเร็จ', icon: Award },
    { id: 'leaderboard' as Page, label: 'Leaderboard', icon: Trophy },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">NT<span>.</span></div>
          <div><b>7 NEW SKILLS</b><small>MICROLEARNING</small></div>
          <button className="icon-btn close-nav" onClick={() => setMobileNav(false)}><X size={18}/></button>
        </div>
        <div className="workspace-label">LEARNING SPACE</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-item ${page === item.id && !activeSkill ? 'active' : ''}`} onClick={() => { setPage(item.id); setActiveSkill(null); setMobileNav(false) }}>
              <Icon size={18}/><span>{item.label}</span>{item.id === 'missions' && <i className="nav-dot"/>}
            </button>
          })}
        </nav>
        <div className="sidebar-spacer"/>
        <div className="streak-card">
          <div className="streak-icon"><Flame size={20}/></div>
          <div><b>Keep your streak!</b><small>เรียนรู้อย่างต่อเนื่องทุกวัน</small></div>
          <strong>3 <small>วัน</small></strong>
        </div>
        <button className="nav-item muted" onClick={() => notify('Prototype: ตั้งค่าระบบจะเปิดให้ใช้งานในระยะถัดไป')}><Settings2 size={18}/>ตั้งค่า</button>
        <div className="sidebar-foot">NT ACADEMY <span>•</span> PILOT VERSION 0.1</div>
      </aside>

      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button>
          <div className="breadcrumb">NT ACADEMY <ChevronRight size={14}/> <span>{activeSkill ? 'LEARNING' : navItems.find(n => n.id === page)?.label.toUpperCase()}</span></div>
          <div className="top-actions">
            <div className="top-xp"><Zap size={15} fill="currentColor"/><b>{progress.xp.toLocaleString()} XP</b></div>
            <button className="icon-btn notification" onClick={() => notify('ยังไม่มีการแจ้งเตือนใหม่')}><Bell size={18}/><i/></button>
            <button className="profile-button" onClick={() => setProfileOpen(v => !v)}><div className="avatar">TN</div><span><b>NT Learner</b><small>Level {level}</small></span><ChevronRight size={14}/></button>
            {profileOpen && <div className="profile-pop"><b>NT Learner</b><small>Demo Account · Pilot</small><button onClick={() => notify('ระบบบัญชี Demo สำหรับทดลองใช้งาน')}>ข้อมูลโปรไฟล์</button><button onClick={() => setProfileOpen(false)}>ปิด</button></div>}
          </div>
        </header>

        <div className="page-content">
          {activeSkill ? (
            <SkillDetail skill={activeSkill} done={progress.completed.includes(activeSkill.id)} showLesson={showLesson} setShowLesson={setShowLesson} selectedAnswer={selectedAnswer} setSelectedAnswer={setSelectedAnswer} submitted={submitted} submitQuiz={submitQuiz} finishLesson={finishLesson} back={() => setActiveSkill(null)}/>
          ) : (
            <>
              {page === 'home' && <HomePage progress={progress} level={level} levelProgress={levelProgress} onExplore={() => setPage('skills')} onOpen={openSkill} onMissions={() => setPage('missions')}/>}
              {page === 'skills' && <SkillsPage skills={filteredSkills} search={search} setSearch={setSearch} onOpen={openSkill} progress={progress}/>}
              {page === 'missions' && <MissionsPage progress={progress} onStart={() => setPage('skills')}/>}
              {page === 'achievements' && <AchievementsPage progress={progress}/>}
              {page === 'leaderboard' && <LeaderboardPage progress={progress}/>}
            </>
          )}
          <footer className="footer"><span>© 2026 NT Academy · 7 New Skills Microlearning</span><span>LEARN SMALL. GROW EVERY DAY.</span></footer>
        </div>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
    </div>
  )
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function HomePage({ progress, level, levelProgress, onExplore, onOpen, onMissions }: { progress: UserProgress; level: number; levelProgress: number; onExplore: () => void; onOpen: (s: Skill) => void; onMissions: () => void }) {
  const recommended = skills[4]
  return <div className="home-page">
    <section className="hero">
      <div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> YOUR LEARNING JOURNEY</div><h1>เรียนรู้วันนี้<br/><em>เก่งขึ้นได้ทุกวัน</em></h1><p>พื้นที่เรียนรู้ทักษะใหม่ของคน NT<br/>เริ่มต้นวันละ 5 นาที แล้วพัฒนาตัวเองไปอีกขั้น</p><button className="btn-primary" onClick={onExplore}>สำรวจ 7 New Skills <ChevronRight size={17}/></button></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-glow"/><div className="hero-core"><div className="core-symbol"><Zap size={42} fill="currentColor"/></div><b>LEVEL UP</b><small>YOUR POTENTIAL</small></div><div className="float-chip chip-one"><Sparkles size={15}/> NEW SKILLS</div><div className="float-chip chip-two"><Trophy size={16}/> +100 XP</div><div className="float-chip chip-three"><Activity size={16}/> GROWTH</div></div>
      <div className="hero-bottom"> <span>01 — LEARN</span><span>02 — PLAY</span><span>03 — LEVEL UP</span></div>
    </section>

    <div className="section-title-row"><div><div className="eyebrow">YOUR PROGRESS</div><h2>เส้นทางการเรียนรู้ของคุณ</h2></div><button className="text-link" onClick={onMissions}>ดูภารกิจทั้งหมด <ChevronRight size={15}/></button></div>
    <section className="stats-grid">
      <div className="stat-card xp-card"><div className="stat-top"><span>EXPERIENCE POINTS</span><Zap size={17}/></div><strong>{progress.xp.toLocaleString()} <small>XP</small></strong><div className="progress-track"><i style={{width: `${levelProgress}%`}}/></div><div className="stat-foot"><span>LEVEL {level}</span><span>{Math.round(levelProgress)}% TO NEXT LEVEL</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>LESSONS COMPLETED</span><BookOpen size={17}/></div><strong>{progress.completed.length.toString().padStart(2,'0')}<small> / 7</small></strong><div className="stat-foot"><span>KEEP LEARNING</span><span>+100 XP / LESSON</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>BADGES EARNED</span><Medal size={17}/></div><strong>{progress.badges.length.toString().padStart(2,'0')}<small> BADGES</small></strong><div className="stat-foot"><span>ACHIEVEMENTS</span><span>COLLECT THEM ALL</span></div></div>
      <div className="stat-card"><div className="stat-top"><span>SKILLS EXPLORED</span><ChartNoAxesCombined size={17}/></div><strong>{progress.explored.length.toString().padStart(2,'0')}<small> / 7</small></strong><div className="stat-foot"><span>DISCOVER MORE</span><span>7 NEW SKILLS</span></div></div>
    </section>

    <div className="section-title-row"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>เรียนรู้ต่อจากที่คุณสนใจ</h2></div><span className="muted-caption">แนะนำสำหรับคุณ</span></div>
    <section className="continue-card">
      <div className="continue-visual"><div className="visual-orb"><Sparkles size={42}/></div><span>FEATURED SKILL</span></div>
      <div className="continue-info"><div className="tag-row"><span className="pill purple">GENERATIVE AI</span><span className="duration"><Clock3 size={13}/> 5 MIN</span></div><h3>{recommended.lessonTitle}</h3><p>{recommended.lessonDescription}</p><div className="continue-meta"><span><BookOpen size={14}/> Micro Lesson 01</span><span><Zap size={14}/> +100 XP</span></div><button className="btn-primary" onClick={() => onOpen(recommended)}>เริ่มเรียนเลย <Play size={15} fill="currentColor"/></button></div>
    </section>

    <div className="section-title-row"><div><div className="eyebrow">EXPLORE THE POSSIBILITIES</div><h2>7 New Skills ของ NT</h2></div><button className="text-link" onClick={onExplore}>ดูทั้งหมด <ChevronRight size={15}/></button></div>
    <div className="skill-mini-grid">{skills.slice(0,4).map(s => <SkillMini key={s.id} skill={s} onClick={() => onOpen(s)} done={progress.completed.includes(s.id)}/>)}</div>
    <section className="mission-banner"><div className="mission-emblem"><Target size={25}/></div><div><b>ภารกิจวันนี้ รอให้คุณพิชิตอยู่!</b><p>เรียนให้จบ 1 บท เพื่อรับ 50 XP และรักษา Learning Streak</p></div><button className="btn-secondary" onClick={onMissions}>ดูภารกิจ <ChevronRight size={16}/></button></section>
  </div>
}

function SkillMini({ skill, onClick, done }: { skill: Skill; onClick: () => void; done: boolean }) {
  const Icon = skill.icon
  return <button className="skill-mini" onClick={onClick}><div className="mini-icon" style={{color:skill.color,background:`${skill.color}18`}}><Icon size={21}/></div><div className="mini-text"><b>{skill.short}</b><small>{skill.title}</small></div>{done ? <CheckCircle2 className="done-icon" size={17}/> : <ChevronRight size={17} className="mini-arrow"/>}</button>
}

function SkillsPage({ skills: list, search, setSearch, onOpen, progress }: { skills: Skill[]; search: string; setSearch: (s: string) => void; onOpen: (s: Skill) => void; progress: UserProgress }) {
  return <div><PageHeading eyebrow="DISCOVER YOUR POTENTIAL" title="Explore 7 New Skills" subtitle="เลือกทักษะที่สนใจ แล้วเริ่มเรียนรู้ทีละนิดในแบบของคุณ" action={<div className="skill-count"><b>07</b><span>SKILL AREAS</span></div>}/>
    <div className="search-wrap"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="ค้นหาทักษะที่คุณสนใจ..."/><span>⌘ K</span></div>
    <div className="skills-grid">{list.map((s, i) => <SkillCard key={s.id} skill={s} index={i} onClick={() => onOpen(s)} done={progress.completed.includes(s.id)} explored={progress.explored.includes(s.id)}/>)}</div>
    {list.length === 0 && <div className="empty-state"><CircleHelp size={30}/><b>ไม่พบทักษะที่ค้นหา</b><span>ลองใช้คำค้นอื่น</span></div>}
  </div>
}

function SkillCard({ skill, index, onClick, done, explored }: { skill: Skill; index: number; onClick: () => void; done: boolean; explored: boolean }) {
  const Icon = skill.icon
  return <button className="skill-card" onClick={onClick} style={{'--skill-color':skill.color} as React.CSSProperties}><div className="card-top"><span className="skill-number">0{skill.id} / 07</span><span className={`status ${done ? 'status-done' : explored ? 'status-progress' : ''}`}>{done ? 'COMPLETED' : explored ? 'IN PROGRESS' : 'READY TO EXPLORE'}</span></div><div className="skill-art"><div className="art-ring"/><div className="art-icon"><Icon size={34}/></div><span className="art-index">0{skill.id}</span></div><div className="skill-card-body"><div className="skill-short">{skill.short}</div><h3>{skill.title}</h3><p>{skill.description}</p><div className="card-meta"><span><BookOpen size={14}/> {skill.lessons} LESSONS</span><span><Clock3 size={14}/> {skill.minutes} MIN</span></div><div className="card-cta">{done ? 'ทบทวนบทเรียน' : 'สำรวจทักษะนี้'} <ChevronRight size={16}/></div></div></button>
}

function SkillDetail({ skill, done, showLesson, setShowLesson, selectedAnswer, setSelectedAnswer, submitted, submitQuiz, finishLesson, back }: { skill: Skill; done: boolean; showLesson: boolean; setShowLesson: (v: boolean) => void; selectedAnswer: number | null; setSelectedAnswer: (v: number) => void; submitted: boolean; submitQuiz: () => void; finishLesson: () => void; back: () => void }) {
  const Icon = skill.icon
  return <div className="detail-page"><button className="back-link" onClick={back}><ArrowLeft size={16}/> กลับไปหน้า Skills</button>
    <div className="detail-hero" style={{'--skill-color':skill.color} as React.CSSProperties}><div className="detail-hero-text"><span className="eyebrow">SKILL 0{skill.id} / 07</span><h1>{skill.title}</h1><p>{skill.description}</p><div className="detail-chips"><span><BookOpen size={14}/> {skill.lessons} Lessons</span><span><Clock3 size={14}/> {skill.minutes} Minutes</span><span><Zap size={14}/> Earn XP</span></div></div><div className="detail-icon"><Icon size={68}/></div></div>
    <div className="detail-columns"><section className="lesson-panel"><div className="panel-heading"><div><div className="eyebrow">START LEARNING</div><h2>Micro Lesson 01</h2></div><span className="pill green">{done ? 'COMPLETED' : '5 MIN'}</span></div>
      <div className="lesson-preview"><div className="lesson-play"><Play size={26} fill="currentColor"/></div><div><span>LESSON 01</span><b>{skill.lessonTitle}</b><small>เรียนรู้แนวคิดสำคัญในเวลาเพียง 5 นาที</small></div></div>
      <h3 className="subhead">สิ่งที่คุณจะได้เรียนรู้</h3><p className="lesson-copy">{skill.lessonDescription}</p>
      <div className="learning-tip"><Sparkles size={18}/><span><b>Learning Tip</b> ลองเชื่อมโยงแนวคิดนี้กับงานจริงที่คุณรับผิดชอบ แล้วสังเกตว่าจะนำไปใช้ได้อย่างไร</span></div>
      {!showLesson ? <button className="btn-primary wide" onClick={() => setShowLesson(true)}>{done ? 'ทบทวนบทเรียน' : 'เริ่มบทเรียน'} <ChevronRight size={17}/></button> : <div className="lesson-expanded"><div className="eyebrow">KNOWLEDGE CHECK</div><h3>{skill.quiz}</h3><div className="answer-list">{skill.answers.map((a,i)=><button key={i} className={`answer-option ${selectedAnswer===i?'selected':''} ${submitted&&i===skill.correct?'correct':''} ${submitted&&selectedAnswer===i&&i!==skill.correct?'incorrect':''}`} onClick={()=>!submitted&&setSelectedAnswer(i)}><span>{String.fromCharCode(65+i)}</span>{a}{submitted&&i===skill.correct&&<CheckCircle2 size={17}/>}</button>)}</div>{submitted&&<div className="answer-explanation"><b>{selectedAnswer===skill.correct?'ถูกต้อง!':'คำอธิบาย'}</b><p>{skill.explanation}</p></div>}<div className="quiz-actions">{!submitted ? <button className="btn-primary wide" disabled={selectedAnswer===null} onClick={submitQuiz}>ตรวจคำตอบ <ChevronRight size={16}/></button> : <button className="btn-primary wide" onClick={finishLesson}>จบบทเรียนและรับ XP <Zap size={16}/></button>}</div></div>}
    </section>
    <aside className="detail-side"><div className="side-card"><div className="eyebrow">YOUR SKILL JOURNEY</div><h3>เส้นทางการเรียนรู้</h3><div className="path-step current"><span>01</span><div><b>พื้นฐานและแนวคิดสำคัญ</b><small>Micro Lesson · 5 min</small></div><Play size={15}/></div><div className="path-step locked"><span>02</span><div><b>นำไปประยุกต์ใช้</b><small>Coming soon</small></div><LockKeyhole size={15}/></div><div className="path-step locked"><span>03</span><div><b>Challenge & Practice</b><small>Coming soon</small></div><LockKeyhole size={15}/></div><div className="side-reward"><div><Zap size={18}/><b>100 XP</b></div><small>รางวัลเมื่อเรียนจบบทเรียน</small></div></div><div className="side-note"><ShieldCheck size={18}/><div><b>เรียนรู้อย่างมั่นใจ</b><p>บทเรียนนี้เป็นตัวอย่างสำหรับ Prototype สามารถปรับปรุงเนื้อหาโดยผู้ดูแลระบบได้ในระยะถัดไป</p></div></div></aside></div>
  </div>
}

function MissionsPage({ progress, onStart }: { progress: UserProgress; onStart: () => void }) {
  return <div><PageHeading eyebrow="YOUR DAILY CHALLENGES" title="Mission Center" subtitle="ภารกิจเล็ก ๆ ที่ช่วยให้คุณพัฒนาทักษะได้อย่างต่อเนื่อง"/><div className="mission-summary"><div><Target size={23}/><span><b>ภารกิจประจำวัน</b><small>ทำภารกิจเพื่อสะสม XP เพิ่มเติม</small></span></div><strong>0 <small>/ 3 COMPLETED</small></strong></div><div className="mission-list">{missions.map((m,i)=><div className="mission-card" key={m.title}><div className="mission-icon"><Target size={23}/></div><div className="mission-content"><span className="eyebrow">DAILY MISSION 0{i+1}</span><h3>{m.title}</h3><p>{m.detail}</p><div className="mission-progress"><i style={{width:`${(m.progress/m.goal)*100}%`}}/></div><small>{m.progress} / {m.goal} completed</small></div><div className="mission-reward"><Zap size={17}/><b>+{m.reward} XP</b><small>REWARD</small></div></div>)}</div><div className="mission-footer"><Sparkles size={20}/><span>ทุกก้าวเล็ก ๆ คือความก้าวหน้าของคุณ</span><button className="btn-primary" onClick={onStart}>เลือกบทเรียน <ChevronRight size={16}/></button></div></div>
}

function AchievementsPage({ progress }: { progress: UserProgress }) {
  const badges = [{id:1,name:'First Steps',desc:'เริ่มต้นเส้นทางการเรียนรู้',icon:'🚀',earned:true},{id:2,name:'Learning Streak',desc:'เรียนรู้อย่างต่อเนื่อง 3 วัน',icon:'🔥',earned:false},{id:3,name:'Data Explorer',desc:'สำรวจทักษะด้านข้อมูล',icon:'📊',earned:progress.completed.includes(1)||progress.explored.includes(1)},{id:4,name:'AI Creator',desc:'เรียนรู้ Generative AI',icon:'✨',earned:progress.completed.includes(5)||progress.explored.includes(5)},{id:5,name:'Cyber Guardian',desc:'พิชิตบทเรียน Cybersecurity',icon:'🛡️',earned:progress.completed.includes(7)},{id:6,name:'Skill Collector',desc:'สำรวจครบทั้ง 7 Skills',icon:'💎',earned:progress.explored.length===7}]
  return <div><PageHeading eyebrow="CELEBRATE YOUR PROGRESS" title="My Achievements" subtitle="ทุกความสำเร็จเริ่มต้นจากการลงมือเรียนรู้"/><div className="achievement-overview"><div className="achievement-big"><Trophy size={32}/><div><b>{progress.badges.length + progress.completed.length} Achievements</b><small>ความสำเร็จที่คุณสะสมได้</small></div></div><div><strong>{progress.xp.toLocaleString()}</strong><small>TOTAL XP</small></div><div><strong>{progress.completed.length}/7</strong><small>SKILLS COMPLETED</small></div></div><div className="section-title-row"><div><div className="eyebrow">BADGE COLLECTION</div><h2>เหรียญแห่งความสำเร็จ</h2></div><span className="muted-caption">{badges.filter(b=>b.earned).length} / {badges.length} UNLOCKED</span></div><div className="badge-grid">{badges.map(b=><div key={b.id} className={`badge-card ${b.earned?'earned':''}`}><div className="badge-art">{b.earned?b.icon:'🔒'}</div><b>{b.name}</b><p>{b.desc}</p><span>{b.earned?'UNLOCKED':'LOCKED'}</span></div>)}</div></div>
}

function LeaderboardPage({ progress }: { progress: UserProgress }) {
  const people = [{name:'NT Innovator',unit:'Digital Technology',xp:3820,initial:'NI'},{name:'Data Explorer',unit:'Business Analytics',xp:3140,initial:'DE'},{name:'You · NT Learner',unit:'NT Academy Pilot',xp:progress.xp,initial:'TN',you:true},{name:'Cyber Ranger',unit:'Network Security',xp:1980,initial:'CR'},{name:'Cloud Navigator',unit:'Infrastructure',xp:1640,initial:'CN'}].sort((a,b)=>b.xp-a.xp)
  return <div><PageHeading eyebrow="LEARN TOGETHER, GROW TOGETHER" title="Leaderboard" subtitle="แรงบันดาลใจจากเพื่อนร่วมเส้นทางการเรียนรู้"/><div className="leaderboard-note"><Users size={19}/><span>กระดานคะแนนตัวอย่างสำหรับ Pilot Demo เท่านั้น ไม่ใช่ข้อมูลพนักงานจริง</span></div><div className="leaderboard-table"><div className="leader-head"><span>RANK</span><span>LEARNER</span><span>XP POINTS</span></div>{people.map((p,i)=><div key={p.name} className={`leader-row ${p.you?'you':''}`}><div className={`rank rank-${i+1}`}>{i===0?<Trophy size={18}/>:`0${i+1}`}</div><div className="leader-person"><div className="avatar">{p.initial}</div><div><b>{p.name}</b><small>{p.unit}</small></div>{p.you&&<span className="you-tag">YOU</span>}</div><strong><Zap size={15}/>{p.xp.toLocaleString()}</strong></div>)}</div><div className="leaderboard-foot"><Star size={17}/> คะแนนจะอัปเดตจากกิจกรรมการเรียนรู้จริงเมื่อเชื่อมต่อฐานข้อมูล</div></div>
}

export default App
