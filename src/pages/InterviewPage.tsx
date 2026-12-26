import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { answerQuestion, interview } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

type ChatMessage = {
  id: number
  role: "assistant" | "user"
  text: string
}

const welcomeMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  text: interview.welcome,
}

export function InterviewPage() {
  usePageTitle("AI 面试官")
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage])
  const [draft, setDraft] = useState("")
  const nextIdRef = useRef(1)
  const messagesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = messagesRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages])

  function ask(question: string) {
    const text = question.trim()
    if (!text) {
      return
    }
    const currentId = nextIdRef.current
    nextIdRef.current += 2
    const userMessage: ChatMessage = { id: currentId, role: "user", text }
    const reply: ChatMessage = { id: currentId + 1, role: "assistant", text: answerQuestion(text) }
    setMessages((current) => [...current, userMessage, reply])
    setDraft("")
  }

  function clearChat() {
    nextIdRef.current = 1
    setMessages([welcomeMessage])
    setDraft("")
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(draft)
  }

  return (
    <div className="page">
      <header className="page-intro">
        <p className="eyebrow">{interview.eyebrow}</p>
        <h1>{interview.title}</h1>
        <p className="lead">{interview.lead}</p>
      </header>

      <section className="chat" aria-label="演示对话">
        <div className="demo-banner">
          <strong>{interview.modeLabel}</strong>
          <span>{interview.modeDetail}</span>
        </div>
        <div className="messages" ref={messagesRef} aria-live="polite">
          {messages.map((message) => (
            <article key={message.id} className={`bubble ${message.role}`}>
              <p className="bubble-role">
                {message.id === 0
                  ? interview.welcomeLabel
                  : message.role === "assistant"
                    ? interview.assistantLabel
                    : interview.userLabel}
              </p>
              <p className="bubble-text">{message.text}</p>
            </article>
          ))}
        </div>
        <div className="suggestions">
          <div className="suggestions-head">
            <p>{interview.recommendLabel}</p>
            <button
              type="button"
              className="clear-button"
              onClick={clearChat}
              disabled={messages.length === 1}
            >
              {interview.clearLabel}
            </button>
          </div>
          <div className="chips">
            {interview.items.map((item) => (
              <button key={item.question} type="button" onClick={() => ask(item.question)}>
                {item.question}
              </button>
            ))}
          </div>
        </div>
        <form className="composer" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="question">
            输入问题
          </label>
          <input
            id="question"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={interview.inputPlaceholder}
            maxLength={120}
          />
          <button type="submit" disabled={draft.trim().length === 0}>
            {interview.sendLabel}
          </button>
        </form>
      </section>
    </div>
  )
}
