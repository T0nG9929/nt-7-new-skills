import { skills } from './skills'
import { skillGapQuestionBank } from './skillGapQuestions'

export type SkillGapDraft = { selfRatings: Record<number, number>; answers: Record<string, number> }
export type SkillConfidence = 'เบื้องต้น' | 'ปานกลาง' | 'สูง'
export type SkillGapResult = {
  skillId: number
  selfScore: number
  diagnosticScore: number
  currentScore: number
  gap: number
  level: 'Beginner' | 'Developing' | 'Proficient' | 'Advanced'
  confidence: SkillConfidence
  correctCount: number
  questionCount: number
  hasCompletedLesson: boolean
}
export type SkillGapAssessment = {
  id: string
  completedAt: string
  targetScore: number
  overallScore: number
  results: SkillGapResult[]
}
export type SkillGapState = { targetScore: number; history: SkillGapAssessment[] }

export const DEFAULT_SKILL_TARGET = 70
export const getSkillGapStorageKey = (userId: string) => `nt-academy-skill-gap-v1:${userId}`
export const getSkillGapPromptDismissalKey = (userId: string) => `nt-academy-skill-gap-prompt-dismissed-v1:${userId}`

export function getSkillLevel(score: number): SkillGapResult['level'] {
  if (score < 40) return 'Beginner'
  if (score < 60) return 'Developing'
  if (score < 80) return 'Proficient'
  return 'Advanced'
}

export function createSkillGapAssessment(draft: SkillGapDraft, targetScore: number, completedSkillIds: number[]): SkillGapAssessment {
  if (skills.some(skill => !Number.isInteger(draft.selfRatings[skill.id]) || draft.selfRatings[skill.id] < 1 || draft.selfRatings[skill.id] > 5 || skillGapQuestionBank[skill.id].some(question => !Number.isInteger(draft.answers[question.id]) || draft.answers[question.id] < 0 || draft.answers[question.id] >= question.options.length))) {
    throw new Error('ตอบแบบประเมินและ Diagnostic Quiz ให้ครบทั้ง 7 ทักษะก่อนดูผล')
  }
  const target = Math.min(100, Math.max(0, Math.round(targetScore)))
  const results = skills.map(skill => {
    const questions = skillGapQuestionBank[skill.id]
    const selfRating = draft.selfRatings[skill.id]
    const selfScore = Math.round(((selfRating - 1) / 4) * 100)
    const correctCount = questions.reduce((count, question) => count + (draft.answers[question.id] === question.correctIndex ? 1 : 0), 0)
    const diagnosticScore = Math.round(correctCount / questions.length * 100)
    // Diagnostic answers carry more weight; self-rating provides context, not a substitute for evidence.
    const currentScore = Math.round(diagnosticScore * 0.75 + selfScore * 0.25)
    return {
      skillId: skill.id,
      selfScore,
      diagnosticScore,
      currentScore,
      gap: target - currentScore,
      level: getSkillLevel(currentScore),
      confidence: questions.length >= 5 ? 'ปานกลาง' as const : 'เบื้องต้น' as const,
      correctCount,
      questionCount: questions.length,
      hasCompletedLesson: completedSkillIds.includes(skill.id),
    }
  })
  return {
    id: crypto.randomUUID(),
    completedAt: new Date().toISOString(),
    targetScore: target,
    overallScore: Math.round(results.reduce((sum, result) => sum + result.currentScore, 0) / results.length),
    results,
  }
}

export function getSkillGapState(userId: string): SkillGapState {
  try {
    const stored = localStorage.getItem(getSkillGapStorageKey(userId))
    if (!stored) return { targetScore: DEFAULT_SKILL_TARGET, history: [] }
    const parsed = JSON.parse(stored) as Partial<SkillGapState>
    return {
      targetScore: Number.isFinite(parsed.targetScore) ? Math.min(100, Math.max(0, Math.round(parsed.targetScore!))) : DEFAULT_SKILL_TARGET,
      history: Array.isArray(parsed.history) ? parsed.history.filter(item => Array.isArray(item.results) && item.results.length === skills.length) : [],
    }
  } catch { return { targetScore: DEFAULT_SKILL_TARGET, history: [] } }
}

export function shouldShowSkillGapPrompt(userId: string) {
  return getSkillGapState(userId).history.length === 0 && sessionStorage.getItem(getSkillGapPromptDismissalKey(userId)) !== '1'
}

export function dismissSkillGapPrompt(userId: string) {
  sessionStorage.setItem(getSkillGapPromptDismissalKey(userId), '1')
}

export function clearSkillGapPromptDismissal(userId: string) {
  sessionStorage.removeItem(getSkillGapPromptDismissalKey(userId))
}

export function saveSkillGapState(userId: string, state: SkillGapState) {
  localStorage.setItem(getSkillGapStorageKey(userId), JSON.stringify(state))
}
