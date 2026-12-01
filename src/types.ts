export type Page = 'dashboard' | 'skills' | 'skill-gap' | 'learning-path' | 'learning-coach' | 'gamification' | 'progress' | 'profile'

export type XpEvent = {
  id: string
  label: string
  amount: number
  date: string
}

export type LearningProgress = {
  xp: number
  explored: number[]
  completed: number[]
  quizzesPassed: number[]
  badges: string[]
  claimedMissions: string[]
  activityDates: string[]
  explorationEvents: { skillId: number; date: string }[]
  xpEvents: XpEvent[]
  assessmentRewardClaimed: boolean
}

export type Achievement = {
  id: string
  title: string
  description: string
  icon: string
  condition: string
  unlocked: (progress: LearningProgress) => boolean
}
