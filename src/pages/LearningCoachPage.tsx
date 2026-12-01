import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Bot, BookOpen, Check, Clock3, MessageCircle, MoreHorizontal, Plus, Sparkles, Trash2, X } from 'lucide-react'
import type { LearningProgress, Page } from '../types'
import { answerCoachQuestion, getCoachQuickQuestions, loadCoachConversations, saveCoachConversations, type CoachConversation, type CoachMessage } from '../data/learningCoachEngine'

type Props = { userId: string; userName: string; progress: LearningProgress; openSkill: (id: number) => void; setPage: (page: Page) => void }

function createConversation(title = 'บทสนทนาใหม่'): CoachConversation {
  return { id: crypto.randomUUID(), title, updatedAt: new Date().toISOString(), messages: [] }
}

export function LearningCoachPage({ userId, userName, progress, openSkill, setPage }: Props) {
  const [conversations, setConversations] = useState(() => loadCoachConversations(userId))
  const [activeId, setActiveId] = useState<string | null>(() => loadCoachConversations(userId)[0]?.id ?? null)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const active = conversations.find(item => item.id === activeId)

  useEffect(() => { saveCoachConversations(userId, conversations) }, [userId, conversations])
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [active?.messages.length, loading])

  const updateConversation = (id: string, update: (conversation: CoachConversation) => CoachConversation) => {
    setConversations(current => current.map(item => item.id === id ? update(item) : item))
  }

  const send = (text: string) => {
    const message = text.trim()
    if (!message || loading) return
    const conversation = active ?? createConversation(message.slice(0, 36))
    const conversationId = conversation.id
    const userMessage: CoachMessage = { id: crypto.randomUUID(), role: 'user', text: message, createdAt: new Date().toISOString() }
    setActiveId(conversationId)
    setDraft('')
    setLoading(true)
    setConversations(current => {
      const exists = current.some(item => item.id === conversationId)
      const next = exists
        ? current.map(item => item.id === conversationId ? { ...item, updatedAt: userMessage.createdAt, messages: [...item.messages, userMessage] } : item)
        : [{ ...conversation, title: message.slice(0, 36), updatedAt: userMessage.createdAt, messages: [userMessage] }, ...current]
      return next
    })

    window.setTimeout(() => {
      const previousSkillId = [...conversation.messages].reverse().find(item => item.skillId)?.skillId
      const response = answerCoachQuestion({ text: message, userId, userName, progress, previousSkillId })
      updateConversation(conversationId, item => ({ ...item, updatedAt: response.createdAt, messages: [...item.messages, response] }))
      setLoading(false)
    }, 420)
  }

  const submit = (event: FormEvent) => { event.preventDefault(); send(draft) }
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(draft) }
  }
  const startNew = () => { setActiveId(null); setDraft('') }
  const deleteConversation = (id: string) => {
    setConversations(current => current.filter(item => item.id !== id))
    if (activeId === id) setActiveId(null)
  }
  const saveTitle = (id: string) => {
    const title = renameDraft.trim()
    if (title) updateConversation(id, item => ({ ...item, title }))
    setRenameId(null)
  }

  const runAction = (message: CoachMessage) => {
    if (message.action?.skillId) openSkill(message.action.skillId)
    else if (message.action?.page) setPage(message.action.page)
  }

  return <div className="coach-page">
    <header className="page-intro coach-intro"><div><span className="eyebrow">NT ACADEMY · LEARNING ASSISTANT</span><h1>NT AI Learning Coach</h1><p>ผู้ช่วยการเรียนรู้ส่วนบุคคลที่อ้างอิงข้อมูลบัญชีและ Knowledge Base ของ 7 New Skills</p></div><span className="coach-prototype-pill"><span/> Prototype · Rule-based</span></header>
    <div className="coach-workspace">
      <aside className="coach-history surface-card" aria-label="ประวัติการสนทนา">
        <div className="coach-history-heading"><div><span className="eyebrow">YOUR CHATS</span><h2>ประวัติสนทนา</h2></div><button className="coach-new-chat" onClick={startNew} aria-label="เริ่มบทสนทนาใหม่"><Plus size={17}/></button></div>
        <button className="coach-new-chat-wide" onClick={startNew}><Plus size={16}/> New Chat</button>
        <div className="coach-history-list">{conversations.map(item => <div key={item.id} className={`coach-history-row ${activeId === item.id ? 'active' : ''}`}>
          {renameId === item.id ? <form onSubmit={event => { event.preventDefault(); saveTitle(item.id) }} className="coach-rename-form"><input autoFocus value={renameDraft} onChange={event => setRenameDraft(event.target.value)} aria-label="ชื่อบทสนทนาใหม่"/><button aria-label="บันทึกชื่อ"><Check size={15}/></button><button type="button" aria-label="ยกเลิก" onClick={() => setRenameId(null)}><X size={15}/></button></form> : <>
            <button className="coach-history-select" onClick={() => setActiveId(item.id)}><MessageCircle size={15}/><span>{item.title}</span></button>
            <div className="coach-history-tools"><button aria-label="เปลี่ยนชื่อบทสนทนา" title="เปลี่ยนชื่อ" onClick={() => { setRenameId(item.id); setRenameDraft(item.title) }}><MoreHorizontal size={15}/></button><button aria-label="ลบบทสนทนา" title="ลบ" onClick={() => deleteConversation(item.id)}><Trash2 size={14}/></button></div>
          </>}
        </div>)}</div>
        <div className="coach-history-note"><Clock3 size={14}/><span>บันทึกในบัญชี Demo นี้เท่านั้น</span></div>
      </aside>

      <section className="coach-chat surface-card" aria-label="แชตกับ NT AI Learning Coach">
        <div className="coach-chat-head"><div className="coach-avatar"><Bot size={23}/><i/></div><div><b>NT AI Learning Coach</b><span>Prototype · Knowledge Base + ข้อมูลของคุณ</span></div><span className="coach-online"><i/> พร้อมช่วย</span></div>
        <div className="coach-messages" aria-live="polite">
          {!active?.messages.length ? <div className="coach-empty"><div className="coach-hero-orb"><Bot size={34}/><Sparkles size={18}/></div><span className="eyebrow">PERSONAL LEARNING COMPANION</span><h2>สวัสดีคุณ{userName} 👋</h2><p>ถามเกี่ยวกับ 7 New Skills หรือให้ช่วยดู Skill Gap, Learning Path และความก้าวหน้าจากบัญชีของคุณ</p><div className="coach-quick-questions">{getCoachQuickQuestions(userId).map(question => <button key={question} onClick={() => send(question)}>{question}<ArrowUp size={14}/></button>)}</div></div> : active.messages.map(message => <article key={message.id} className={`coach-message ${message.role}`}><span className="coach-message-avatar">{message.role === 'assistant' ? <Bot size={17}/> : userName.slice(0, 1).toUpperCase()}</span><div className="coach-bubble-wrap"><div className="coach-bubble">{message.text}</div><time>{new Date(message.createdAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</time>{message.action && <button className="coach-message-action" onClick={() => runAction(message)}>{message.action.label}{message.action.skillId ? <BookOpen size={15}/> : <ArrowUp size={15}/>}</button>}</div></article>)}
          {loading && <div className="coach-message assistant"><span className="coach-message-avatar"><Bot size={17}/></span><div className="coach-bubble coach-typing" aria-label="กำลังคิด"><i/><i/><i/></div></div>}
          <div ref={bottomRef}/>
        </div>
        <div className="coach-composer-wrap"><form className="coach-composer" onSubmit={submit}><textarea value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={handleKeyDown} placeholder="ถามเกี่ยวกับทักษะหรือแผนการเรียนของคุณ…" rows={1} aria-label="พิมพ์ข้อความ"/><button type="submit" disabled={!draft.trim() || loading} aria-label="ส่งข้อความ"><ArrowUp size={19}/></button></form><small>Prototype ไม่ใช่ AI Model จริง · Enter เพื่อส่ง · Shift+Enter ขึ้นบรรทัดใหม่</small></div>
      </section>
    </div>
  </div>
}
