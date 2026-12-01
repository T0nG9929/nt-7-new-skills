import { skills } from './skills'
import type { LearningProgress } from '../types'
import type { SkillGapAssessment } from './skillGap'

export type LearningPriority = 'high' | 'medium' | 'low'
export type CourseStatus = 'recommended' | 'in-progress' | 'completed'
export type LearningCourse = {
  id: string
  skillId: number
  title: string
  description: string
  minutes: number
}
export type PlannedCourse = LearningCourse & {
  gap: number
  currentScore: number
  priority: LearningPriority
  reason: string
  status: CourseStatus
  order: number
}
export type LearningPathPlan = {
  targetScore: number
  skills: Array<{ skillId: number; currentScore: number; gap: number; priority: LearningPriority; reason: string; course: PlannedCourse | null }>
  courses: PlannedCourse[]
  missingSkillIds: number[]
  recommendedCount: number
  inProgressCount: number
  completedCount: number
  progressPercent: number
}

// Mapping points only to the lesson titles already present in the Skill Detail pages.
export const SKILL_COURSE_MAPPING: Record<number, string[]> = {
  1: ['skill-1-lesson-01'],
  2: ['skill-2-lesson-01'],
  3: ['skill-3-lesson-01'],
  4: ['skill-4-lesson-01'],
  5: ['skill-5-lesson-01'],
  6: ['skill-6-lesson-01'],
  7: ['skill-7-lesson-01'],
}

export const getLearningCourseCatalog = (): LearningCourse[] => skills.map(skill => ({
  id: `skill-${skill.id}-lesson-01`,
  skillId: skill.id,
  title: skill.lessonTitle,
  description: skill.lessonDescription,
  minutes: skill.minutes,
}))

export function getLearningPriority(gap: number): LearningPriority {
  if (gap >= 30) return 'high'
  if (gap > 0) return 'medium'
  return 'low'
}

function priorityReason(gap: number, target: number, score: number, priority: LearningPriority) {
  if (gap > 0) return `คะแนน ${score} ยังต่ำกว่าเป้าหมาย ${target} อยู่ ${gap} คะแนน จึงจัดเป็น Priority ${priority === 'high' ? 'สูง' : 'ปานกลาง'} และเรียงช่องว่างมากก่อน`
  return `คะแนน ${score} ถึงหรือสูงกว่าเป้าหมาย ${target} แล้ว จัดเป็น Priority ต่ำสำหรับการต่อยอดตามความสมัครใจ`
}

export function buildLearningPathPlan(
  assessment: SkillGapAssessment,
  progress: LearningProgress,
  mapping: Record<number, string[]> = SKILL_COURSE_MAPPING,
): LearningPathPlan {
  const catalog = getLearningCourseCatalog()
  const catalogById = new Map(catalog.map(course => [course.id, course]))
  const sortedResults = assessment.results
    .map(result => ({ ...result, gap: assessment.targetScore - result.currentScore }))
    .sort((a, b) => b.gap - a.gap || a.currentScore - b.currentScore || a.skillId - b.skillId)
  const seenCourseIds = new Set<string>()
  const missingSkillIds: number[] = []
  const courses: PlannedCourse[] = []
  const pathSkills = sortedResults.map(result => {
    const priority = getLearningPriority(result.gap)
    const reason = priorityReason(result.gap, assessment.targetScore, result.currentScore, priority)
    const mappedIds = mapping[result.skillId] ?? []
    const matchedCourse = mappedIds.map(id => catalogById.get(id)).find(course => course && !seenCourseIds.has(course.id))
    if (!matchedCourse) {
      missingSkillIds.push(result.skillId)
      return { skillId: result.skillId, currentScore: result.currentScore, gap: result.gap, priority, reason, course: null }
    }
    seenCourseIds.add(matchedCourse.id)
    const status: CourseStatus = progress.completed.includes(result.skillId)
      ? 'completed'
      : progress.explored.includes(result.skillId) || progress.quizzesPassed.includes(result.skillId)
        ? 'in-progress'
        : 'recommended'
    const course: PlannedCourse = { ...matchedCourse, gap: result.gap, currentScore: result.currentScore, priority, reason, status, order: courses.length + 1 }
    courses.push(course)
    return { skillId: result.skillId, currentScore: result.currentScore, gap: result.gap, priority, reason, course }
  })
  const completedCount = courses.filter(course => course.status === 'completed').length
  const recommendedCount = courses.filter(course => course.status === 'recommended').length
  const inProgressCount = courses.filter(course => course.status === 'in-progress').length
  return {
    targetScore: assessment.targetScore,
    skills: pathSkills,
    courses,
    missingSkillIds,
    recommendedCount,
    inProgressCount,
    completedCount,
    progressPercent: courses.length ? Math.round(completedCount / courses.length * 100) : 0,
  }
}
