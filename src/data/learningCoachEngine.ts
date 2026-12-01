import { skills } from './skills'
import { learningCoachKnowledge } from './learningCoachKnowledge'
import { buildLearningPathPlan } from './learningPath'
import { getSkillGapState } from './skillGap'
import type { LearningProgress, Page } from '../types'

export type CoachMessage = { id: string; role: 'user' | 'assistant'; text: string; createdAt: string; skillId?: number; action?: { label: string; page?: Page; skillId?: number } }
export type CoachConversation = { id: string; title: string; updatedAt: string; messages: CoachMessage[] }
export type CoachIntent = 'strengths' | 'gaps' | 'priority' | 'courses' | 'progress' | 'path' | 'concept' | 'unsupported'

export const getCoachStorageKey = (userId: string) => `nt-academy-learning-coach-v1:${userId}`

export function loadCoachConversations(userId: string): CoachConversation[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(getCoachStorageKey(userId)) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is CoachConversation => typeof item?.id === 'string' && typeof item?.title === 'string' && Array.isArray(item?.messages))
  } catch { return [] }
}

export function saveCoachConversations(userId: string, conversations: CoachConversation[]) {
  localStorage.setItem(getCoachStorageKey(userId), JSON.stringify(conversations))
}

const skillTerms: Array<{ id: number; terms: string[] }> = [
  { id: 1, terms: ['data communication', 'data storytelling', 'storytelling', 'การสื่อสารข้อมูล', 'เล่าเรื่องข้อมูล', 'กราฟ'] },
  { id: 2, terms: ['data science', 'data analytics', 'analytics', 'วิทยาศาสตร์ข้อมูล', 'วิเคราะห์ข้อมูล', 'ข้อมูล'] },
  { id: 3, terms: ['project management', 'บริหารโครงการ', 'จัดการโครงการ', 'project'] },
  { id: 4, terms: ['cloud computing', 'cloud', 'คลาวด์', 'iaas', 'paas', 'saas'] },
  { id: 5, terms: ['generative ai', 'gen ai', 'ปัญญาประดิษฐ์', 'ai', 'prompt'] },
  { id: 6, terms: ['ux/ui', 'ux', 'ui', 'digital marketing', 'ออกแบบประสบการณ์', 'การตลาดดิจิทัล'] },
  { id: 7, terms: ['cybersecurity', 'ไซเบอร์', 'ความปลอดภัย', 'phishing', 'ฟิชชิง'] },
]

function detectSkill(text: string, previousSkillId?: number) {
  const normalized = text.toLocaleLowerCase('th')
  const found = skillTerms.find(item => item.terms.some(term => normalized.includes(term)))
  return found?.id ?? previousSkillId
}

export function detectCoachIntent(text: string): CoachIntent {
  const value = text.toLocaleLowerCase('th')
  if (/จุดแข็ง|เก่งด้าน|แข็งแกร่ง|strength/.test(value)) return 'strengths'
  if (/ขาด|ช่องว่าง|gap|อ่อนด้าน|พัฒนาอะไร/.test(value)) return 'gaps'
  if (/ก่อน|priority|ลำดับ|ควรพัฒนา|เริ่มจาก/.test(value)) return 'priority'
  if (/หลักสูตร|คอร์ส|บทเรียน|แนะนำ.*เรียน|course/.test(value)) return 'courses'
  if (/เรียนไปถึงไหน|ความก้าวหน้า|progress|xp|level|เรียนจบ/.test(value)) return 'progress'
  if (/learning path|เส้นทาง|แผนการเรียน|แผนเรียน/.test(value)) return 'path'
  if (skillTerms.some(item => item.terms.some(term => value.includes(term))) || /อธิบาย|คืออะไร|ตัวอย่าง|ฝึก/.test(value)) return 'concept'
  return 'unsupported'
}

function getPersonalData(userId: string, progress: LearningProgress) {
  const state = getSkillGapState(userId)
  const assessment = state.history[0]
  const plan = assessment ? buildLearningPathPlan({ ...assessment, targetScore: state.targetScore }, progress) : null
  return { state, assessment, plan }
}

export function answerCoachQuestion(input: { text: string; userId: string; userName: string; progress: LearningProgress; previousSkillId?: number }): CoachMessage {
  const { text, userId, userName, progress } = input
  const skillId = detectSkill(text, input.previousSkillId)
  const intent = detectCoachIntent(text)
  const { assessment, plan } = getPersonalData(userId, progress)
  const skillLabel = (id: number) => skills.find(skill => skill.id === id)?.title ?? 'ทักษะนี้'
  const priorityAction = { label: 'ดู Skill Gap Assessment', page: 'skill-gap' as const }
  let response = ''
  let action: CoachMessage['action']

  if (intent === 'strengths' || intent === 'gaps' || intent === 'priority' || intent === 'courses' || intent === 'path') {
    if (!assessment || !plan) {
      response = `สวัสดีคุณ${userName} ตอนนี้บัญชีนี้ยังไม่มีผล Skill Assessment จึงยังสรุปจุดแข็ง ช่องว่าง หรือแผนเฉพาะบุคคลไม่ได้ ลองทำแบบประเมินก่อน แล้วผมจะอ้างอิงผลจริงของบัญชีนี้ครับ`
      action = priorityAction
    } else if (intent === 'strengths') {
      const strongest = [...assessment.results].sort((a, b) => b.currentScore - a.currentScore || a.skillId - b.skillId).slice(0, 3)
      response = `จากผลประเมินล่าสุดของคุณ${userName} (คะแนนเฉลี่ย ${assessment.overallScore}/100) จุดแข็ง 3 อันดับคือ ${strongest.map(item => `${skillLabel(item.skillId)} ${item.currentScore}/100`).join(' · ')} คะแนนนี้มาจาก Self-Assessment และ Diagnostic Quiz เมื่อ ${new Date(assessment.completedAt).toLocaleDateString('th-TH')}`
    } else if (intent === 'gaps') {
      const gaps = plan.skills.filter(item => item.gap > 0).slice(0, 3)
      response = gaps.length ? `จากผลประเมินล่าสุด ทักษะที่ยังต่ำกว่าเป้าหมาย ${plan.targetScore} มากที่สุดคือ ${gaps.map(item => `${skillLabel(item.skillId)} (คะแนน ${item.currentScore}, Gap ${item.gap})`).join(' · ')} นี่เป็นผลตามข้อมูลบัญชีของคุณ ไม่ใช่การประเมินมาตรฐานอย่างเป็นทางการ` : `ผลประเมินล่าสุดไม่พบ Skill Gap ที่ต่ำกว่าเป้าหมาย ${plan.targetScore} คะแนนแล้ว คุณสามารถตั้งเป้าหมายใหม่ในหน้า Analyzer ได้`
      action = { label: 'เปิด Skill Gap Overview', page: 'skill-gap' }
    } else if (intent === 'priority') {
      const top = plan.skills.filter(item => item.gap > 0).slice(0, 3)
      response = top.length ? `แนะนำให้เริ่มจาก ${top.map((item, index) => `${index + 1}) ${skillLabel(item.skillId)} — Gap ${item.gap} คะแนน`).join('  ')} เพราะแผนเรียงช่องว่างมากก่อน และใช้คะแนนปัจจุบันเป็นเกณฑ์ตัดสินเมื่อ Gap เท่ากัน` : 'ตอนนี้คะแนนทุกทักษะถึงเป้าหมายแล้ว หากต้องการต่อยอด สามารถเลือกทบทวนบทเรียนจากคลังทักษะได้'
      action = { label: 'ดู Learning Path', page: 'learning-path' }
    } else {
      if (intent === 'path' && !plan.courses.length) {
        response = 'มีผลประเมินแล้ว แต่ยังไม่มีบทเรียนที่จับคู่กับทักษะในแผนนี้ โปรดดูหน้า Smart Learning Path ซึ่งแสดงรายการที่จับคู่ได้จริง'
        action = { label: 'เปิด Learning Path', page: 'learning-path' }
      } else {
        const courses = plan.courses.filter(course => course.status !== 'completed').slice(0, 3)
        response = courses.length ? `แผนของคุณจัดลำดับจาก Skill Gap ล่าสุด บทเรียนที่แนะนำคือ ${courses.map((course, index) => `${index + 1}) “${course.title}” (${skillLabel(course.skillId)}, ${course.status === 'in-progress' ? 'กำลังเรียน' : 'ยังไม่เริ่ม'})`).join(' · ')} ชื่อบทเรียนดึงจาก Skill Detail ที่มีอยู่ในระบบ` : 'บทเรียนที่จับคู่ได้ในแผนนี้เรียนจบแล้ว จึงไม่มีรายการที่ต้องเรียนซ้ำ คุณเลือกทบทวนเองจากคลังทักษะได้'
        action = { label: 'เปิด Smart Learning Path', page: 'learning-path' }
      }
    }
  } else if (intent === 'progress') {
    const completedNames = progress.completed.map(id => skillLabel(id))
    const activeNames = progress.explored.filter(id => !progress.completed.includes(id)).map(id => skillLabel(id))
    response = `ข้อมูลความก้าวหน้าของบัญชีคุณ: ${progress.completed.length} บทเรียนจบ, ${activeNames.length} ทักษะที่เริ่มเรียน, ${progress.xp.toLocaleString()} XP และ ${progress.badges.length} badges${completedNames.length ? ` · เรียนจบ: ${completedNames.join(', ')}` : ''}. ${assessment ? `มีผล Skill Assessment ล่าสุดวันที่ ${new Date(assessment.completedAt).toLocaleDateString('th-TH')}` : 'ยังไม่มีผล Skill Assessment'}`
  } else if (intent === 'concept' && skillId) {
    const knowledge = learningCoachKnowledge.find(item => item.skillId === skillId)!
    response = `${knowledge.title}: ${knowledge.summary}\n\nบทเรียนที่มีในระบบ “${knowledge.lessonTitle}” อธิบายว่า ${knowledge.lesson}\n\nตัวอย่างแนวคิดจากชุดความรู้เริ่มต้น: ${knowledge.example}\n\nแนวทางฝึก: ${knowledge.practice}`
    action = { label: 'เปิดบทเรียนนี้', skillId }
  } else if (intent === 'concept' && !skillId) {
    response = 'ผมช่วยอธิบายแนวคิด ตัวอย่าง และแนวทางฝึกของ 7 New Skills ได้ โปรดระบุชื่อทักษะ เช่น Cloud Computing หรือ Cybersecurity'
  } else {
    response = 'ผมยังไม่เข้าใจคำถามนี้ Prototype นี้ตอบจาก Knowledge Base ของ 7 New Skills และข้อมูลส่วนตัวด้าน Skill Gap, Learning Path, บทเรียน และ XP ลองถามว่า “จุดแข็งของฉันคืออะไร?”, “ฉันควรพัฒนาอะไรก่อน?” หรือ “อธิบาย Cloud Computing”'
  }

  return { id: crypto.randomUUID(), role: 'assistant', text: response, createdAt: new Date().toISOString(), skillId, action }
}

export function getCoachQuickQuestions(userId: string) {
  const hasAssessment = getSkillGapState(userId).history.length > 0
  return hasAssessment
    ? ['ฉันมีจุดแข็งด้านใด?', 'ฉันควรพัฒนาทักษะอะไรก่อน?', 'แนะนำหลักสูตรให้ฉัน', 'ช่วยอธิบาย Learning Path ของฉัน']
    : ['อธิบาย Generative AI', 'Cybersecurity คืออะไร?', 'Data Storytelling คืออะไร?', 'ฉันควรพัฒนาทักษะอะไรก่อน?']
}
