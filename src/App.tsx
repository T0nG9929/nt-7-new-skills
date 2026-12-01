import { useState } from 'react'
import { AppShell } from './components/AppShell'
import { AuthPage } from './pages/AuthPage'
import { skills } from './data/skills'
import { useLearningProgress } from './hooks/useLearningProgress'
import { DashboardPage } from './pages/DashboardPage'
import { GamificationPage } from './pages/GamificationPage'
import { ProgressPage } from './pages/ProgressPage'
import { ProfilePage } from './pages/ProfilePage'
import { SkillDetailPage } from './pages/SkillDetailPage'
import { SkillsPage } from './pages/SkillsPage'
import { SkillGapPage } from './pages/SkillGapPage'
import { LearningPathPage } from './pages/LearningPathPage'
import { LearningCoachPage } from './pages/LearningCoachPage'
import { SkillGapWelcomeModal } from './components/SkillGapWelcomeModal'
import type { Page } from './types'
import type { DemoUser } from './types/auth'
import { useDemoAuth } from './hooks/useDemoAuth'
import { dismissSkillGapPrompt, shouldShowSkillGapPrompt } from './data/skillGap'

function App() {
  const auth = useDemoAuth()
  if (!auth.ready) return <main className="auth-loading"><span className="auth-loading-mark">NT</span><span>กำลังเตรียมพื้นที่ Demo…</span></main>
  if (!auth.user) return <AuthPage login={auth.login} register={auth.register}/>
  return <AuthenticatedApp user={auth.user} logout={auth.logout}/>
}

function AuthenticatedApp({ user, logout }: { user: DemoUser; logout: () => void }) {
  const [page, setPage] = useState<Page>('dashboard')
  const [activeSkillId, setActiveSkillId] = useState<number | null>(null)
  const [showSkillGapPrompt, setShowSkillGapPrompt] = useState(() => shouldShowSkillGapPrompt(user.id))
  const [startAssessment, setStartAssessment] = useState(false)
  const { progress, dispatch } = useLearningProgress(user.id)
  const openSkill = (id: number) => { setActiveSkillId(id); setPage('skills'); dispatch({ type: 'explore', skillId: id }) }
  const skill = skills.find(item => item.id === activeSkillId)
  const goNextSkill = () => openSkill((activeSkillId ?? 1) % skills.length + 1)

  return <AppShell page={activeSkillId ? 'skills' : page} setPage={next => { setActiveSkillId(null); setPage(next) }} xp={progress.xp} notifications={progress.xpEvents} user={user} logout={logout}>
    {activeSkillId && skill ? <SkillDetailPage skill={skill} progress={progress} dispatch={dispatch} back={() => setActiveSkillId(null)} next={goNextSkill}/> : <>
      {page === 'dashboard' && <DashboardPage progress={progress} openSkill={openSkill} setPage={setPage}/>}
      {page === 'skills' && <SkillsPage progress={progress} openSkill={openSkill}/>}
      {page === 'skill-gap' && <SkillGapPage userId={user.id} progress={progress} dispatch={dispatch} openSkill={openSkill} startImmediately={startAssessment} onAssessmentStarted={() => setStartAssessment(false)}/>}
      {page === 'learning-path' && <LearningPathPage userId={user.id} progress={progress} openSkill={openSkill} setPage={setPage}/>}
      {page === 'learning-coach' && <LearningCoachPage userId={user.id} userName={user.name} progress={progress} openSkill={openSkill} setPage={setPage}/>}
      {page === 'gamification' && <GamificationPage progress={progress} openSkill={openSkill}/>}
      {page === 'progress' && <ProgressPage progress={progress}/>}
      {page === 'profile' && <ProfilePage progress={progress} dispatch={dispatch} user={user} logout={logout}/>}
    </>}
    {!activeSkillId && page === 'dashboard' && showSkillGapPrompt && <SkillGapWelcomeModal onClose={() => { dismissSkillGapPrompt(user.id); setShowSkillGapPrompt(false) }} onStart={() => { dismissSkillGapPrompt(user.id); setShowSkillGapPrompt(false); setStartAssessment(true); setPage('skill-gap') }}/>}
  </AppShell>
}

export default App
