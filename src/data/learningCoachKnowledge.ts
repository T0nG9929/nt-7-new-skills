import { skills } from './skills'

/** Curated starter content for the rule-based demo coach; this is not an official NT competency standard. */
export const learningCoachKnowledge = skills.map(skill => ({
  skillId: skill.id,
  title: skill.title,
  summary: skill.description,
  lessonTitle: skill.lessonTitle,
  lesson: skill.lessonDescription,
  example: skill.explanation,
  practice: `เริ่มจากบทเรียน “${skill.lessonTitle}” แล้วลองนำแนวคิดไปใช้กับงานหรือโจทย์ใกล้ตัว`,
}))
