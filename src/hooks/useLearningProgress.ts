import { useEffect, useReducer } from 'react'
import { ACHIEVEMENTS, getMissionClaimKey, MISSIONS, WEEKLY_MISSIONS, XP_RULES } from '../data/gamification'
import type { LearningProgress, XpEvent } from '../types'

const LEGACY_STORAGE_KEY = 'nt-academy-demo-progress-v1'
export const getLearningProgressStorageKey = (userId: string) => `nt-academy-progress-v1:${userId}`
const emptyProgress: LearningProgress = {
  xp: 0, explored: [], completed: [], quizzesPassed: [], badges: [],
  claimedMissions: [], activityDates: [], explorationEvents: [], xpEvents: [],
  assessmentRewardClaimed: false,
}

export type Action = { type: 'explore'; skillId: number } | { type: 'passQuiz'; skillId: number } | { type: 'completeLesson'; skillId: number } | { type: 'completeAssessment' } | { type: 'reset' }

function award(progress: LearningProgress, label: string, amount: number): LearningProgress {
  const event: XpEvent = { id: `${Date.now()}-${Math.random()}`, label, amount, date: new Date().toISOString() }
  const today = new Date().toISOString().slice(0, 10)
  return { ...progress, xp: progress.xp + amount, xpEvents: [event, ...progress.xpEvents].slice(0, 100), activityDates: [...new Set([today, ...progress.activityDates])].slice(0, 365) }
}

function unlock(progress: LearningProgress): LearningProgress {
  const badges = ACHIEVEMENTS.filter(item => item.unlocked(progress)).map(item => item.id)
  let next = { ...progress, badges }
  const allMissions = [...MISSIONS, ...WEEKLY_MISSIONS]
  allMissions.forEach(mission => {
    const claimKey = getMissionClaimKey(mission.id, mission.period)
    if (mission.complete(next) && !next.claimedMissions.includes(claimKey)) {
      next = award({ ...next, claimedMissions: [...next.claimedMissions, claimKey] }, `ภารกิจ: ${mission.title}`, mission.reward)
    }
  })
  return next
}

export function learningProgressReducer(state: LearningProgress, action: Action): LearningProgress {
  if (action.type === 'reset') return emptyProgress
  if (action.type === 'explore') {
    if (state.explored.includes(action.skillId)) return state
    return unlock({ ...state, explored: [...state.explored, action.skillId], explorationEvents: [...state.explorationEvents, { skillId: action.skillId, date: new Date().toISOString() }] })
  }
  if (action.type === 'passQuiz') {
    if (state.quizzesPassed.includes(action.skillId)) return state
    return unlock(award({ ...state, quizzesPassed: [...state.quizzesPassed, action.skillId] }, 'ผ่านแบบทดสอบ', XP_RULES.quizPass))
  }
  if (action.type === 'completeAssessment') {
    if (state.assessmentRewardClaimed) return state
    return unlock(award({ ...state, assessmentRewardClaimed: true }, 'ทำ Skill Gap Assessment ครบ 7 ทักษะ', 50))
  }
  if (state.completed.includes(action.skillId)) return state
  const next = { ...state, completed: [...state.completed, action.skillId] }
  return unlock(award(award(next, 'เรียนจบบทเรียนตัวอย่าง', XP_RULES.lessonComplete), 'จบโมดูลทักษะ', XP_RULES.skillModuleComplete))
}

function loadProgress(userId: string): LearningProgress {
  try {
    const key = getLearningProgressStorageKey(userId)
    let saved = localStorage.getItem(key)
    // Preserve progress created before accounts were introduced by assigning it to the built-in Demo learner.
    if (!saved && userId === 'demo-learner') {
      saved = localStorage.getItem(LEGACY_STORAGE_KEY)
      if (saved) localStorage.setItem(key, saved)
    }
    if (!saved) return emptyProgress
    const parsed = JSON.parse(saved) as LearningProgress
    return { ...emptyProgress, ...parsed }
  } catch { return emptyProgress }
}

export function useLearningProgress(userId: string) {
  const [progress, dispatch] = useReducer(learningProgressReducer, userId, loadProgress)
  useEffect(() => { localStorage.setItem(getLearningProgressStorageKey(userId), JSON.stringify(progress)) }, [progress, userId])
  return { progress, dispatch }
}
