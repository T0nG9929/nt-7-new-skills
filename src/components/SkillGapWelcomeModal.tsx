import { useEffect, useRef } from 'react'
import { ArrowRight, Check, Target, X } from 'lucide-react'

export function SkillGapWelcomeModal({ onClose, onStart }: { onClose: () => void; onStart: () => void }) {
  const dialog = useRef<HTMLElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const callbacks = useRef({ onClose, onStart })
  callbacks.current = { onClose, onStart }

  useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeButton.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        callbacks.current.onClose()
        previousFocus.current?.focus()
        return
      }
      if (event.key !== 'Tab') return
      const controls = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled])')
      if (!controls?.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function close() {
    callbacks.current.onClose()
    previousFocus.current?.focus()
  }

  return <div className="skill-gap-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close() }}>
    <section ref={dialog} className="skill-gap-welcome-modal" role="dialog" aria-modal="true" aria-labelledby="skill-gap-modal-title" aria-describedby="skill-gap-modal-description">
      <button ref={closeButton} className="skill-gap-modal-close" onClick={close} aria-label="ปิดหน้าต่างแนะนำการประเมิน"><X size={19}/></button>
      <div className="skill-gap-modal-art" aria-hidden="true"><span className="modal-art-orbit"/><span className="modal-art-icon"><Target size={33}/></span><i className="modal-art-dot dot-a"/><i className="modal-art-dot dot-b"/></div>
      <span className="eyebrow">WELCOME TO YOUR LEARNING JOURNEY</span>
      <h2 id="skill-gap-modal-title">เริ่มจากสำรวจทักษะของคุณ</h2>
      <p id="skill-gap-modal-description">ทำ Skill Self-Assessment และ Diagnostic Quiz เพื่อดูจุดแข็ง ช่องว่าง และบทเรียนที่เหมาะกับเป้าหมายของคุณ</p>
      <div className="skill-gap-modal-points"><span><Check size={15}/> ครบทั้ง 7 New Skills</span><span><Check size={15}/> ใช้คำตอบของคุณวิเคราะห์ผล</span><span><Check size={15}/> บันทึกผลแยกตามบัญชี</span></div>
      <div className="skill-gap-modal-actions"><button className="primary-button" onClick={callbacks.current.onStart}>เริ่มประเมินตอนนี้ <ArrowRight size={17}/></button><button className="modal-later-button" onClick={close}>ไว้ภายหลัง</button></div>
      <small className="skill-gap-modal-note">ชุดคำถามเริ่มต้นสำหรับ Demo · ไม่ใช่มาตรฐานประเมินอย่างเป็นทางการของ NT</small>
    </section>
  </div>
}
