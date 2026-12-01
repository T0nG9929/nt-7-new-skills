import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Award, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Compass, RefreshCw, Target, TrendingUp, Zap } from 'lucide-react'
import { skills } from '../data/skills'
import { skillGapQuestionBank } from '../data/skillGapQuestions'
import { createSkillGapAssessment, DEFAULT_SKILL_TARGET, getSkillGapState, saveSkillGapState, type SkillGapAssessment, type SkillGapDraft, type SkillGapState } from '../data/skillGap'
import type { LearningProgress } from '../types'
import type { Action } from '../hooks/useLearningProgress'

type Props = { userId: string; progress: LearningProgress; dispatch: (action: Action) => void; openSkill: (id: number) => void; startImmediately: boolean; onAssessmentStarted: () => void }
const emptyDraft: SkillGapDraft = { selfRatings: {}, answers: {} }
const ratingLabels = ['ยังไม่เคยใช้', 'กำลังเริ่มต้น', 'ทำได้บางส่วน', 'ทำได้ด้วยตนเอง', 'อธิบายและประยุกต์ได้']

export function SkillGapPage({ userId, progress, dispatch, openSkill, startImmediately, onAssessmentStarted }: Props) {
  const [stored, setStored] = useState<SkillGapState>(() => getSkillGapState(userId))
  const [view, setView] = useState<'overview' | 'assessment' | 'results'>(stored.history.length ? 'results' : 'overview')
  const [draft, setDraft] = useState<SkillGapDraft>(emptyDraft)
  const [step, setStep] = useState(0)
  const [rewardMessage, setRewardMessage] = useState('')
  const latest = stored.history[0]
  const currentSkill = skills[step]
  const questions = skillGapQuestionBank[currentSkill.id]
  const answeredCount = Object.keys(draft.selfRatings).length + Object.keys(draft.answers).length
  const currentStepComplete = Number.isInteger(draft.selfRatings[currentSkill.id]) && questions.every(question => Number.isInteger(draft.answers[question.id]))

  function updateStored(next: SkillGapState) {
    setStored(next)
    saveSkillGapState(userId, next)
  }

  function beginAssessment() {
    setDraft(emptyDraft); setStep(0); setRewardMessage(''); setView('assessment')
  }

  useEffect(() => {
    if (startImmediately) {
      beginAssessment()
      onAssessmentStarted()
    }
  }, [startImmediately, onAssessmentStarted])

  function submitAssessment() {
    try {
      const run = createSkillGapAssessment(draft, stored.targetScore, progress.completed)
      const next = { ...stored, history: [run, ...stored.history] }
      updateStored(next)
      if (!progress.assessmentRewardClaimed) {
        dispatch({ type: 'completeAssessment' })
        setRewardMessage('รับ 50 XP สำหรับการประเมินครั้งแรกแล้ว · การประเมินซ้ำจะไม่ให้ XP ซ้ำ')
      } else setRewardMessage('ผลประเมินใหม่บันทึกแล้ว · ไม่ได้รับ XP ซ้ำ')
      setView('results')
    } catch (error) {
      setRewardMessage(error instanceof Error ? error.message : 'กรุณาตอบแบบประเมินให้ครบ')
    }
  }

  function changeTarget(value: number) {
    updateStored({ ...stored, targetScore: value })
  }

  const currentResults = useMemo(() => latest?.results.map(result => ({ ...result, gap: stored.targetScore - result.currentScore })) ?? [], [latest, stored.targetScore])
  const priorities = [...currentResults].filter(result => result.gap > 0).sort((a, b) => b.gap - a.gap || a.currentScore - b.currentScore)
  const recommendationSkills = priorities.slice(0, 3).map(result => ({ result, skill: skills.find(item => item.id === result.skillId) })).filter(item => item.skill)
  const totalQuestions = Object.values(skillGapQuestionBank).reduce((sum, items) => sum + items.length, 0)

  return <div className="skill-gap-page">
    <header className="page-intro skill-gap-intro"><div><span className="eyebrow">PERSONAL SKILL DEVELOPMENT</span><h1>Smart Skill Gap Analyzer</h1><p>ประเมินทักษะจากคำตอบจริง แล้ววางแผนเรียนรู้ขั้นต่อไปของคุณ</p></div><div className="gap-intro-mark"><Target size={23}/><span>7 SKILLS</span></div></header>
    <div className="gap-disclaimer"><CircleHelp size={17}/><p><b>ชุดคำถามเริ่มต้นสำหรับ Demo</b> ผลลัพธ์เป็นการประเมินเบื้องต้น ไม่ใช่มาตรฐานสมรรถนะอย่างเป็นทางการของ NT และไม่มีการส่งข้อมูลออกจากอุปกรณ์</p></div>

    {view === 'assessment' && <AssessmentFlow step={step} draft={draft} setDraft={setDraft} targetScore={stored.targetScore} answeredCount={answeredCount} currentStepComplete={currentStepComplete} onPrevious={() => setStep(value => Math.max(0, value - 1))} onNext={() => step < skills.length - 1 ? setStep(value => value + 1) : submitAssessment()} onCancel={() => setView(latest ? 'results' : 'overview')}/>}

    {view !== 'assessment' && <>
      {!latest ? <section className="gap-start-card"><div className="gap-start-art"><div className="gap-orbit"/><span className="gap-start-medal"><Target size={39}/></span><span className="gap-orbit-dot dot-one"/><span className="gap-orbit-dot dot-two"/></div><div className="gap-start-copy"><span className="eyebrow">YOUR PERSONAL BASELINE</span><h2>เริ่มจากรู้ระดับปัจจุบันของคุณ</h2><p>ตอบ Self-Assessment และ Diagnostic Quiz รวม 21 รายการ ครบทั้ง 7 New Skills แล้วดูคะแนน ช่องว่าง และบทเรียนที่เหมาะกับเป้าหมาย</p><div className="gap-start-meta"><span><Check size={15}/> Self-Assessment 7 ด้าน</span><span><Check size={15}/> Diagnostic Quiz {totalQuestions} ข้อ</span><span><Check size={15}/> ใช้เวลาประมาณ 8–10 นาที</span></div><TargetSetting target={stored.targetScore} onChange={changeTarget}/><button className="primary-button" onClick={beginAssessment}>เริ่มประเมินทักษะ <ArrowRight size={17}/></button></div></section> : <>
        <section className="gap-result-hero"><div className="gap-score-orb" style={{ '--score': `${latest.overallScore}%` } as React.CSSProperties}><div><b>{latest.overallScore}</b><small>/ 100</small></div></div><div className="gap-result-copy"><span className="eyebrow">OVERALL SKILL SCORE · BASED ON YOUR ANSWERS</span><h2>ผลการประเมินทักษะล่าสุด</h2><p>ค่าเฉลี่ยจากผล Self-Assessment (25%) และ Diagnostic Quiz (75%) ครบ {latest.results.length} ทักษะ</p><div className="gap-result-tags"><span><Award size={15}/> {getLevelLabel(latest.overallScore)}</span><span><Compass size={15}/> ความเชื่อมั่น: เบื้องต้น</span><span>ประเมิน {new Date(latest.completedAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}</span></div></div><button className="outline-button gap-reassess" onClick={beginAssessment}><RefreshCw size={16}/> ประเมินใหม่</button></section>
        <TargetSetting target={stored.targetScore} onChange={changeTarget}/>
        <div className="gap-visual-grid"><section className="surface-card gap-chart-card"><div className="section-heading"><div><span className="eyebrow">SKILL PROFILE</span><h2>ภาพรวมคะแนน 7 ทักษะ</h2></div><span className="gap-confidence-pill">ผลเบื้องต้น</span></div><RadarChart results={currentResults} target={stored.targetScore}/><div className="gap-chart-note"><span className="radar-legend-score"/> คะแนนจากคำตอบ <span className="radar-legend-target"/> ระดับเป้าหมาย</div></section>
          <section className="surface-card gap-chart-card"><div className="section-heading"><div><span className="eyebrow">TARGET VS CURRENT</span><h2>ช่องว่างเทียบเป้าหมาย</h2></div><Target size={19}/></div><div className="gap-bars">{currentResults.map(result => { const skill = skills.find(item => item.id === result.skillId)!; return <div className="gap-bar-row" key={result.skillId}><span className="gap-bar-name" title={skill.title}>{skill.short}</span><div className="gap-bar-track"><i style={{ width: `${result.currentScore}%` }}/><span className="gap-bar-target" style={{ left: `${stored.targetScore}%` }}/></div><b className={result.gap <= 0 ? 'met' : ''}>{result.gap <= 0 ? `ถึงเป้า +${Math.abs(result.gap)}` : `−${result.gap}`}</b></div> })}</div><p className="gap-formula">ช่องว่าง = เป้าหมาย {stored.targetScore} − คะแนนปัจจุบัน · ค่าติดลบหมายถึงถึงเป้าหมายแล้ว</p></section></div>
        <section className="surface-card gap-skill-section"><div className="section-heading"><div><span className="eyebrow">EVIDENCE-BASED RESULTS</span><h2>ระดับและหลักฐานรายทักษะ</h2></div><span className="gap-confidence-pill">ความเชื่อมั่นเบื้องต้น · 2 คำถาม/ทักษะ</span></div><div className="gap-skill-grid">{currentResults.map(result => { const skill = skills.find(item => item.id === result.skillId)!; return <article className="gap-skill-card" key={result.skillId} style={{ '--skill': skill.color } as React.CSSProperties}><div className="gap-skill-card-top"><span className="gap-skill-icon"><skill.icon size={22}/></span><span className="gap-level-badge">{result.level}</span></div><h3>{skill.title}</h3><div className="gap-skill-score"><b>{result.currentScore}</b><span>/ 100</span><span className={result.gap <= 0 ? 'gap-status met' : 'gap-status'}>{result.gap <= 0 ? 'ถึงเป้าหมาย' : `ขาด ${result.gap} คะแนน`}</span></div><div className="gap-evidence-bar"><i style={{ width: `${result.currentScore}%` }}/><span style={{ left: `${stored.targetScore}%` }}/></div><div className="gap-evidence-sources"><span>Quiz {result.correctCount}/{result.questionCount} · {result.diagnosticScore}</span><span>Self {result.selfScore}</span></div><div className="gap-confidence-line"><span>ความเชื่อมั่น: {result.confidence}</span><span>{result.hasCompletedLesson ? 'มีประวัติจบบทเรียน' : 'ยังไม่มีประวัติจบบทเรียน'}</span></div><small className="gap-course-caveat">ประวัติเรียนใช้เป็นบริบท ไม่ได้นำมาบวกคะแนนความเชี่ยวชาญ</small></article> })}</div></section>
        <div className="gap-visual-grid gap-lower-grid"><section className="surface-card gap-priority-card"><div className="section-heading"><div><span className="eyebrow">TOP PRIORITIES</span><h2>3 ทักษะที่ควรพัฒนาก่อน</h2></div><TrendingUp size={19}/></div>{priorities.length ? <div className="gap-priorities">{priorities.slice(0, 3).map((result, index) => { const skill = skills.find(item => item.id === result.skillId)!; return <article className="gap-priority-row" key={result.skillId}><span className={`priority-number priority-${index + 1}`}>{index + 1}</span><span className="priority-icon" style={{ color: skill.color, '--skill': skill.color } as React.CSSProperties}><skill.icon size={19}/></span><span className="priority-copy"><b>{skill.title}</b><small>{priorityReason(result, stored.targetScore)}</small></span><strong>Gap {result.gap}</strong></article> })}</div> : <div className="gap-all-met"><Award size={25}/><b>ทุกทักษะถึงเป้าหมายแล้ว</b><span>ตั้งเป้าหมายสูงขึ้นหรือประเมินใหม่เมื่อมีทักษะเพิ่ม</span></div>}</section>
          <section className="surface-card gap-recommendations"><div className="section-heading"><div><span className="eyebrow">RECOMMENDED LEARNING PATH</span><h2>บทเรียนแนะนำสำหรับคุณ</h2></div><BookOpen size={19}/></div>{recommendationSkills.length ? recommendationSkills.map(({ result, skill }, index) => <article className="gap-course-row" key={skill!.id}><span className="course-step">0{index + 1}</span><span className="course-copy"><small>{skill!.title}</small><b>{skill!.lessonTitle}</b><span><BookOpen size={13}/> บทเรียนตัวอย่าง · {skill!.minutes} นาที</span><em>แนะนำเพราะมีช่องว่าง {result.gap} คะแนนจากเป้าหมาย และเป็นบทเรียนที่มีอยู่ในระบบ</em></span><button className="course-action" aria-label={`เปิดบทเรียน ${skill!.lessonTitle}`} onClick={() => openSkill(skill!.id)}><ArrowRight size={17}/></button></article>) : <div className="gap-all-met"><BookOpen size={23}/><b>ทักษะทั้งหมดถึงเป้าหมายแล้ว</b><span>ยังไม่มีบทเรียนที่ต้องแนะนำตามเป้าหมายนี้</span></div>}</section></div>
        <AssessmentHistory history={stored.history}/>
        {rewardMessage && <div className="gap-reward-note"><Zap size={17}/>{rewardMessage}</div>}
      </>}
    </>}
  </div>
}

function TargetSetting({ target, onChange }: { target: number; onChange: (value: number) => void }) {
  return <section className="gap-target-setting"><span className="target-icon"><Target size={18}/></span><div className="target-copy"><b>Target Skill Level</b><small>กำหนดคะแนนเป้าหมายที่ต้องการในทุกทักษะ</small></div><input type="range" min="0" max="100" step="5" value={target} onChange={event => onChange(Number(event.target.value))} aria-label="คะแนนเป้าหมายทักษะ"/><output>{target}<small> / 100</small></output></section>
}

function AssessmentFlow({ step, draft, setDraft, targetScore, answeredCount, currentStepComplete, onPrevious, onNext, onCancel }: { step: number; draft: SkillGapDraft; setDraft: (next: SkillGapDraft | ((current: SkillGapDraft) => SkillGapDraft)) => void; targetScore: number; answeredCount: number; currentStepComplete: boolean; onPrevious: () => void; onNext: () => void; onCancel: () => void }) {
  const skill = skills[step]
  const questions = skillGapQuestionBank[skill.id]
  const totalItems = skills.length + Object.values(skillGapQuestionBank).reduce((sum, items) => sum + items.length, 0)
  const percent = Math.round(answeredCount / totalItems * 100)
  return <section className="assessment-flow surface-card"><div className="assessment-topline"><button className="assessment-back" onClick={onCancel}><ArrowLeft size={16}/> กลับหน้าวิเคราะห์</button><span>เป้าหมาย {targetScore} คะแนน</span></div><div className="assessment-progress-head"><div><span className="eyebrow">SKILL ASSESSMENT · STEP {step + 1} OF {skills.length}</span><h2>{skill.title}</h2></div><b>{answeredCount} / {totalItems} รายการ</b></div><div className="assessment-progress-track"><i style={{ width: `${percent}%` }}/></div>
    <div className="assessment-section-head"><span className="assessment-section-icon"><Compass size={18}/></span><div><b>Self-Assessment</b><small>เลือกข้อความที่ตรงกับประสบการณ์ของคุณที่สุด</small></div></div><fieldset className="self-rating-options"><legend>คุณประเมินความสามารถด้านนี้ของตนเองอย่างไร?</legend>{ratingLabels.map((label, index) => <label className={draft.selfRatings[skill.id] === index + 1 ? 'selected' : ''} key={label}><input type="radio" name={`self-${skill.id}`} checked={draft.selfRatings[skill.id] === index + 1} onChange={() => setDraft(current => ({ ...current, selfRatings: { ...current.selfRatings, [skill.id]: index + 1 } }))}/><span className="rating-number">{index + 1}</span><span>{label}</span></label>)}</fieldset>
    <div className="assessment-section-head diagnostic-heading"><span className="assessment-section-icon quiz-icon"><Check size={18}/></span><div><b>Diagnostic Quiz</b><small>เลือกคำตอบที่เหมาะสมที่สุด · ตอบถูก 1 คะแนน</small></div></div><div className="diagnostic-questions">{questions.map((question, index) => { const selected = draft.answers[question.id]; const hasAnswered = Number.isInteger(selected); return <fieldset className="diagnostic-question" key={question.id}><legend><span>{index + 1}</span>{question.prompt}</legend><div className="diagnostic-options">{question.options.map((option, optionIndex) => { const isSelected = selected === optionIndex; const isCorrect = optionIndex === question.correctIndex; return <label className={`diagnostic-option ${isSelected ? 'selected' : ''} ${hasAnswered && isCorrect ? 'correct' : ''} ${isSelected && !isCorrect ? 'incorrect' : ''}`} key={option}><input type="radio" name={question.id} checked={isSelected} disabled={hasAnswered} onChange={() => setDraft(current => ({ ...current, answers: { ...current.answers, [question.id]: optionIndex } }))}/><span className="option-letter">{String.fromCharCode('A'.charCodeAt(0) + optionIndex)}</span><span>{option}</span>{hasAnswered && isCorrect && <Check size={16}/>}</label> })}</div>{hasAnswered && <p className={`diagnostic-explanation ${selected === question.correctIndex ? 'right' : 'wrong'}`}><b>{selected === question.correctIndex ? 'ถูกต้อง' : 'คำตอบที่เหมาะสม:'}</b> {question.explanation}</p>}</fieldset> })}</div>
    <div className="assessment-actions"><button className="outline-button" onClick={onPrevious} disabled={step === 0}><ChevronLeft size={16}/> ก่อนหน้า</button><span>ทำครบทั้ง 7 ทักษะเพื่อดูผลวิเคราะห์</span><button className="primary-button" onClick={onNext} disabled={!currentStepComplete}>{step === skills.length - 1 ? 'วิเคราะห์ผล' : 'ทักษะถัดไป'} {step === skills.length - 1 ? <Target size={16}/> : <ChevronRight size={16}/>}</button></div>
  </section>
}

function RadarChart({ results, target }: { results: SkillGapAssessment['results']; target: number }) {
  const center = 150, radius = 104
  const point = (value: number, index: number, distance = radius) => { const angle = -Math.PI / 2 + index * (Math.PI * 2 / skills.length); const r = distance * value / 100; return `${center + Math.cos(angle) * r},${center + Math.sin(angle) * r}` }
  const scorePoints = results.map((result, index) => point(result.currentScore, index)).join(' ')
  const targetPoints = results.map((_, index) => point(target, index)).join(' ')
  return <svg className="radar-chart" viewBox="0 0 300 300" role="img" aria-label={`Radar Chart: ${results.map(item => `${skills[item.skillId - 1].title} ${item.currentScore} คะแนน`).join(', ')}`}>
    {[25, 50, 75, 100].map(value => <polygon key={value} points={skills.map((_, index) => point(value, index)).join(' ')} className="radar-grid"/>)}
    {skills.map((skill, index) => <g key={skill.id}><line x1={center} y1={center} x2={point(100, index).split(',')[0]} y2={point(100, index).split(',')[1]} className="radar-axis"/><text x={point(100, index, radius + 20).split(',')[0]} y={point(100, index, radius + 20).split(',')[1]} className="radar-label" textAnchor="middle">{skill.short}</text></g>)}
    <polygon points={targetPoints} className="radar-target"/><polygon points={scorePoints} className="radar-score"/>
    {results.map((result, index) => <circle key={result.skillId} cx={point(result.currentScore, index).split(',')[0]} cy={point(result.currentScore, index).split(',')[1]} r="4" className="radar-point"/>)}
  </svg>
}

function AssessmentHistory({ history }: { history: SkillGapAssessment[] }) {
  return <section className="surface-card assessment-history"><div className="section-heading"><div><span className="eyebrow">ASSESSMENT HISTORY</span><h2>พัฒนาการจากการประเมินแต่ละครั้ง</h2></div><TrendingUp size={19}/></div>{history.length > 1 ? <div className="history-list">{history.slice(0, 8).map((run, index) => { const previous = history[index + 1]; const delta = previous ? run.overallScore - previous.overallScore : null; return <article className="history-row" key={run.id}><span className="history-index">{history.length - index}</span><span className="history-date">{new Date(run.completedAt).toLocaleDateString('th-TH', { dateStyle: 'medium' })}</span><span className="history-track"><i style={{ width: `${run.overallScore}%` }}/></span><b>{run.overallScore}<small>/100</small></b><span className={`history-delta ${delta === null ? '' : delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`}>{delta === null ? 'เริ่มต้น' : delta > 0 ? `+${delta} คะแนน` : delta < 0 ? `${delta} คะแนน` : 'คงเดิม'}</span></article> })}</div> : <div className="history-empty"><span className="history-empty-icon"><TrendingUp size={19}/></span><span><b>{history.length ? 'นี่คือผลประเมินแรกของคุณ' : 'ประวัติจะปรากฏหลังทำแบบประเมิน'}</b><small>{history.length ? 'กลับมาประเมินอีกครั้งเพื่อเปรียบเทียบพัฒนาการ' : 'ผลแต่ละครั้งจะบันทึกแยกตามบัญชีผู้ใช้'}</small></span></div>}</section>
}

function getLevelLabel(score: number) {
  if (score < 40) return 'Beginner'
  if (score < 60) return 'Developing'
  if (score < 80) return 'Proficient'
  return 'Advanced'
}

function priorityReason(result: SkillGapAssessment['results'][number], target: number) {
  const completionNote = result.hasCompletedLesson ? ' แม้เคยจบบทเรียนแล้ว การจบหลักสูตรไม่นับเป็นความเชี่ยวชาญโดยอัตโนมัติ.' : ''
  return `คะแนนปัจจุบัน ${result.currentScore} ต่ำกว่าเป้าหมาย ${target} อยู่ ${result.gap} คะแนน และเรียงตามช่องว่างจากมากไปน้อย.${completionNote}`
}
