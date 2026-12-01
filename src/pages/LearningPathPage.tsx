import { ArrowRight, Award, BookOpen, CheckCircle2, CircleHelp, Clock3, Compass, Flag, Target, TrendingUp, Zap } from 'lucide-react'
import { skills } from '../data/skills'
import { buildLearningPathPlan, type CourseStatus, type LearningPriority } from '../data/learningPath'
import { getSkillGapState } from '../data/skillGap'
import { getLevel } from '../data/gamification'
import type { LearningProgress, Page } from '../types'

type Props = { userId: string; progress: LearningProgress; openSkill: (id: number) => void; setPage: (page: Page) => void }

export function LearningPathPage({ userId, progress, openSkill, setPage }: Props) {
  const analyzerState = getSkillGapState(userId)
  const latest = analyzerState.history[0]
  if (!latest) return <section className="learning-path-empty"><div className="path-empty-mark"><Target size={30}/></div><span className="eyebrow">PERSONALIZED LEARNING PLAN</span><h1>เริ่มต้นด้วย Skill Gap Assessment</h1><p>ทำแบบประเมินก่อน เพื่อให้ระบบจัดลำดับหลักสูตรจากคะแนนและเป้าหมายของคุณ โดยไม่สร้างคะแนนหรือแผนขึ้นมาเอง</p><button className="primary-button" onClick={() => setPage('skill-gap')}>ไปทำ Skill Gap Assessment <ArrowRight size={17}/></button></section>

  const plan = buildLearningPathPlan({ ...latest, targetScore: analyzerState.targetScore }, progress)
  const highCount = plan.skills.filter(item => item.priority === 'high').length
  const mediumCount = plan.skills.filter(item => item.priority === 'medium').length
  const lowCount = plan.skills.filter(item => item.priority === 'low').length
  const activeCourses = plan.courses.filter(course => course.status !== 'completed')

  return <div className="learning-path-page">
    <header className="page-intro learning-path-intro"><div><span className="eyebrow">PERSONALIZED DEVELOPMENT · ACCOUNT DATA</span><h1>Smart Learning Path</h1><p>เส้นทางนี้จัดลำดับจาก Skill Gap ล่าสุดและปรับตาม progress ของบัญชีคุณ</p></div><div className="path-updated"><TrendingUp size={17}/><span>อิงผลประเมิน {new Date(latest.completedAt).toLocaleDateString('th-TH', { dateStyle: 'medium' })}</span></div></header>
    <section className="learning-path-summary"><div className="path-summary-main"><span className="path-summary-icon"><Compass size={23}/></span><div><span className="eyebrow">MY LEARNING PATH</span><h2>{plan.courses.length} บทเรียนในแผนเฉพาะบุคคล</h2><p>เป้าหมาย {plan.targetScore} คะแนน · เรียงช่องว่างจากมากไปน้อย และใช้คะแนนต่ำกว่าเป็นเกณฑ์ตัดสินเมื่อ Gap เท่ากัน</p></div></div><div className="path-completion"><div className="path-completion-ring" style={{ '--path-progress': `${plan.progressPercent}%` } as React.CSSProperties}><b>{plan.progressPercent}%</b></div><span>เรียนจบแล้ว {plan.completedCount}/{plan.courses.length}</span></div></section>
    <section className="path-count-grid"><PathCount icon={<Flag size={18}/>} label="แนะนำให้เรียน" value={plan.recommendedCount} detail="ยังไม่เริ่ม" tone="yellow"/><PathCount icon={<TrendingUp size={18}/>} label="กำลังเรียน" value={plan.inProgressCount} detail="เริ่มแล้ว ยังไม่จบ" tone="blue"/><PathCount icon={<CheckCircle2 size={18}/>} label="เรียนจบ" value={plan.completedCount} detail="จาก progress เดิม" tone="green"/><PathCount icon={<Zap size={18}/>} label="XP ปัจจุบัน" value={progress.xp.toLocaleString()} detail={`Level ${getLevel(progress.xp).level}`} tone="gold"/></section>

    <section className="surface-card path-gap-overview"><div className="section-heading"><div><span className="eyebrow">SKILL GAP OVERVIEW</span><h2>ทักษะที่ควรพัฒนาตามลำดับ</h2></div><span className="path-priority-legend"><i className="priority-high-dot"/>สูง <i className="priority-medium-dot"/>ปานกลาง <i className="priority-low-dot"/>ต่ำ</span></div><div className="path-gap-list">{plan.skills.map((item, index) => { const skill = skills.find(candidate => candidate.id === item.skillId)!; return <article className="path-gap-item" key={item.skillId}><span className={`path-rank ${item.priority}`}>{String(index + 1).padStart(2, '0')}</span><span className="path-gap-skill-icon" style={{ '--skill': skill.color, color: skill.color } as React.CSSProperties}><skill.icon size={19}/></span><div className="path-gap-copy"><b>{skill.title}</b><small>{item.reason}</small></div><div className="path-gap-score"><strong>{item.currentScore}</strong><small>คะแนน</small></div><span className={`path-priority-badge ${item.priority}`}>{priorityLabel(item.priority)}</span><span className={`path-gap-value ${item.gap <= 0 ? 'met' : ''}`}>{item.gap <= 0 ? `ถึงเป้า +${Math.abs(item.gap)}` : `Gap ${item.gap}`}</span></article> })}</div><div className="path-priority-summary"><span>Priority สูง <b>{highCount}</b></span><span>ปานกลาง <b>{mediumCount}</b></span><span>ต่ำ/ถึงเป้า <b>{lowCount}</b></span></div></section>

    <section className="surface-card path-courses-section"><div className="section-heading"><div><span className="eyebrow">RECOMMENDED COURSES</span><h2>หลักสูตรที่มีอยู่ในระบบ</h2></div><span className="path-course-total"><BookOpen size={16}/> {activeCourses.length} รายการที่ยังเรียนไม่จบ</span></div>{activeCourses.length ? <div className="path-course-grid">{activeCourses.map((course, index) => { const skill = skills.find(item => item.id === course.skillId)!; return <article className={`path-course-card ${course.status}`} key={course.id} style={{ '--skill': skill.color } as React.CSSProperties}><div className="path-course-card-top"><span className="path-course-order">ขั้น {index + 1}</span><span className={`path-priority-badge ${course.priority}`}>{priorityLabel(course.priority)}</span></div><span className="path-course-skill">{skill.title}</span><h3>{course.title}</h3><p>{course.reason}</p><div className="path-course-meta"><span><Clock3 size={14}/> {course.minutes} นาที</span><CourseStatusBadge status={course.status}/></div><button className="path-course-action" onClick={() => openSkill(course.skillId)}>{course.status === 'in-progress' ? 'เรียนต่อ' : 'เปิดหลักสูตร'} <ArrowRight size={16}/></button></article> })}</div> : plan.missingSkillIds.length ? <div className="path-no-courses missing"><CircleHelp size={23}/><b>ไม่พบหลักสูตรที่ตรงกับ Skill Gap ในข้อมูลระบบ</b><span>ตรวจสอบ Skill Gap Overview เพื่อดูทักษะที่ยังไม่มีบทเรียน Mapping ไว้</span></div> : <div className="path-no-courses"><CheckCircle2 size={23}/><b>ไม่มีหลักสูตรที่ต้องเรียนซ้ำ</b><span>หลักสูตรที่ตรงกับแผนนี้เรียนจบแล้ว หากต้องการทบทวน เลือกทักษะจากคลังทักษะได้ด้วยตนเอง</span></div>}{activeCourses.length > 0 && plan.missingSkillIds.length > 0 && <div className="path-missing-courses"><b>ไม่พบหลักสูตรที่ตรงกับทักษะต่อไปนี้:</b> {plan.missingSkillIds.map(id => skills.find(skill => skill.id === id)?.title).filter(Boolean).join(', ')}</div>}</section>

    <section className="surface-card path-roadmap-section"><div className="section-heading"><div><span className="eyebrow">LEARNING ROADMAP</span><h2>ลำดับการเรียนรู้ของคุณ</h2></div><span className="demo-tag">อัปเดตจาก progress จริง</span></div><div className="path-roadmap">{plan.courses.map((course, index) => { const skill = skills.find(item => item.id === course.skillId)!; return <article className={`roadmap-step ${course.status}`} key={course.id}><span className="roadmap-step-number">{String(index + 1).padStart(2, '0')}</span><span className="roadmap-connector"/><span className="roadmap-skill-icon" style={{ '--skill': skill.color, color: skill.color } as React.CSSProperties}><skill.icon size={18}/></span><div className="roadmap-copy"><span>{skill.title} · Priority {priorityLabel(course.priority)}</span><b>{course.title}</b><small>{course.status === 'completed' ? 'เรียนจบแล้ว · ไม่มีการเพิ่มเป็นงานที่ต้องเรียนซ้ำ' : course.status === 'in-progress' ? 'กำลังเรียน · กลับไปเรียนต่อได้' : 'รอเริ่มเรียนตามลำดับ Skill Gap'}</small></div><CourseStatusBadge status={course.status}/>{course.status === 'completed' && <button className="roadmap-review" onClick={() => openSkill(course.skillId)}>ทบทวนโดยสมัครใจ</button>}</article> })}</div></section>
    <p className="path-data-note"><Award size={15}/> ชื่อบทเรียนและระยะเวลาอ้างอิงจากข้อมูลที่มีใน Skill Detail เท่านั้น · สถานะเรียนอ่านจากบัญชี Demo ปัจจุบัน</p>
  </div>
}

function PathCount({ icon, label, value, detail, tone }: { icon: React.ReactNode; label: string; value: string | number; detail: string; tone: string }) {
  return <article className="path-count-card"><span className={`path-count-icon ${tone}`}>{icon}</span><div><small>{label}</small><b>{value}</b><span>{detail}</span></div></article>
}

function CourseStatusBadge({ status }: { status: CourseStatus }) {
  const label = status === 'completed' ? 'เรียนจบแล้ว' : status === 'in-progress' ? 'กำลังเรียน' : 'แนะนำ'
  return <span className={`course-status-badge ${status}`}>{status === 'completed' ? <CheckCircle2 size={13}/> : status === 'in-progress' ? <TrendingUp size={13}/> : <BookOpen size={13}/>} {label}</span>
}

function priorityLabel(priority: LearningPriority) {
  return priority === 'high' ? 'สูง' : priority === 'medium' ? 'ปานกลาง' : 'ต่ำ'
}
