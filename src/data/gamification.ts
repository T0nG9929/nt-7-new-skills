import type { Achievement, LearningProgress } from '../types'

export const XP_RULES = {
  lessonComplete: 20,
  quizPass: 30,
  skillModuleComplete: 100,
} as const

export const LEVELS = [
  { level: 1, title: 'Beginner', minXp: 0 },
  { level: 2, title: 'Explorer', minXp: 250 },
  { level: 3, title: 'Practitioner', minXp: 600 },
  { level: 4, title: 'Specialist', minXp: 1100 },
  { level: 5, title: 'Expert', minXp: 1800 },
  { level: 6, title: 'Master', minXp: 2800 },
] as const

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-step', title: 'First Step', description: 'จบบทเรียนตัวอย่างบทแรก', icon: '🚀', condition: 'จบบทเรียน 1 บท', unlocked: p => p.completed.length >= 1 },
  { id: 'learning-explorer', title: 'Learning Explorer', description: 'เปิดสำรวจ 3 ทักษะ', icon: '🧭', condition: 'สำรวจ 3 ทักษะ', unlocked: p => p.explored.length >= 3 },
  { id: 'quiz-master', title: 'Quiz Master', description: 'ผ่านแบบทดสอบ 5 ทักษะ', icon: '🎯', condition: 'ผ่านแบบทดสอบ 5 ครั้ง', unlocked: p => p.quizzesPassed.length >= 5 },
  { id: 'data-storyteller', title: 'Data Storyteller', description: 'จบบทเรียน Data Storytelling', icon: '📊', condition: 'จบบทเรียนทักษะที่ 1', unlocked: p => p.completed.includes(1) },
  { id: 'cloud-navigator', title: 'Cloud Navigator', description: 'จบบทเรียน Cloud Computing', icon: '☁️', condition: 'จบบทเรียนทักษะที่ 4', unlocked: p => p.completed.includes(4) },
  { id: 'ai-creator', title: 'AI Creator', description: 'จบบทเรียน Generative AI', icon: '✨', condition: 'จบบทเรียนทักษะที่ 5', unlocked: p => p.completed.includes(5) },
  { id: 'security-guardian', title: 'Security Guardian', description: 'จบบทเรียน Cybersecurity', icon: '🛡️', condition: 'จบบทเรียนทักษะที่ 7', unlocked: p => p.completed.includes(7) },
  { id: 'seven-skills', title: 'Seven Skills Champion', description: 'จบบทเรียนตัวอย่างครบทั้ง 7 ทักษะ', icon: '💎', condition: 'จบบทเรียนครบ 7 ทักษะ', unlocked: p => p.completed.length === 7 },
]

export const MISSIONS = [
  { id: 'first-lesson', period: 'daily' as const, title: 'ก้าวแรกของการเรียนรู้', detail: 'เรียนบทเรียนตัวอย่างให้จบ 1 บท', reward: 30, complete: (p: LearningProgress) => p.completed.length >= 1 },
  { id: 'first-quiz', period: 'daily' as const, title: 'เช็กความเข้าใจ', detail: 'ผ่านแบบทดสอบ 1 ครั้ง', reward: 20, complete: (p: LearningProgress) => p.quizzesPassed.length >= 1 },
  { id: 'explore-three', period: 'daily' as const, title: 'เปิดโลกทักษะใหม่', detail: 'สำรวจทักษะให้ครบ 3 หมวด', reward: 20, complete: (p: LearningProgress) => p.explored.length >= 3 },
]

const inLastSevenDays = (date: string) => Date.now() - new Date(date).getTime() < 7 * 24 * 60 * 60 * 1000
export const WEEKLY_MISSIONS = [
  { id: 'weekly-lessons', period: 'weekly' as const, title: 'เรียนรู้ต่อเนื่อง', detail: 'เรียนจบบทเรียนตัวอย่าง 3 ทักษะใน 7 วัน', reward: 60, complete: (p: LearningProgress) => p.xpEvents.filter(event => event.label === 'เรียนจบบทเรียนตัวอย่าง' && inLastSevenDays(event.date)).length >= 3 },
  { id: 'weekly-explorer', period: 'weekly' as const, title: 'สำรวจให้กว้างขึ้น', detail: 'เปิดสำรวจให้ครบ 5 ทักษะใน 7 วัน', reward: 40, complete: (p: LearningProgress) => new Set(p.explorationEvents.filter(event => inLastSevenDays(event.date)).map(event => event.skillId)).size >= 5 },
  { id: 'weekly-quiz', period: 'weekly' as const, title: 'ทบทวนความเข้าใจ', detail: 'ผ่านแบบทดสอบ 3 ทักษะใน 7 วัน', reward: 50, complete: (p: LearningProgress) => p.xpEvents.filter(event => event.label === 'ผ่านแบบทดสอบ' && inLastSevenDays(event.date)).length >= 3 },
]

export const getMissionClaimKey = (id: string, period: 'daily' | 'weekly', date = new Date()) => {
  const keyDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  if (period === 'weekly') keyDate.setUTCDate(keyDate.getUTCDate() - ((keyDate.getUTCDay() + 6) % 7))
  return `${id}:${keyDate.toISOString().slice(0, 10)}`
}

export const getLevel = (xp: number) => [...LEVELS].reverse().find(level => xp >= level.minXp) ?? LEVELS[0]

export const getLevelProgress = (xp: number) => {
  const current = getLevel(xp)
  const next = LEVELS.find(level => level.level === current.level + 1)
  if (!next) return 100
  return Math.min(100, ((xp - current.minXp) / (next.minXp - current.minXp)) * 100)
}
