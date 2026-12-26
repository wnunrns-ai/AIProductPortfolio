import { useEffect, useRef, useState } from "react"
import type { FormEvent } from "react"
import { interview } from "../data/portfolio"
import { usePageTitle } from "./usePageTitle"

type ChatMessage = {
  id: number
  role: "assistant" | "user"
  text: string
}

type ErrorState = {
  text: string
  retryQuestion: string
} | null

type ApiPayload = {
  reply?: unknown
  error?: unknown
}

const STORAGE_KEY = "wjq-interview-usage"
const welcomeMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  text: interview.welcome,
}

function getTodayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${now.getFullYear()}-${month}-${day}`
}

function readTodayUsage(): { date: string; count: number } {
  const date = getTodayKey()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: unknown; count?: unknown }
      if (parsed.date === date && typeof parsed.count === "number" && Number.isFinite(parsed.count)) {
        return { date, count: Math.max(0, Math.floor(parsed.count)) }
      }
    }
  } catch {
    // 浏览器禁用本地存储时退化为仅本次页面内存计数
  }
  return { date, count: 0 }
}

function buildApiMessages(history: ChatMessage[], latestQuestion: string) {
  const historyTurns = history
    .filter((message) => message.id !== 0)
    .slice(-6)
    .map((message) => ({ role: message.role, content: message.text }))

  const last = historyTurns[historyTurns.length - 1]
  if (!last || last.role !== "user" || last.content !== latestQuestion) {
    historyTurns.push({ role: "user", content: latestQuestion })
  }
  return historyTurns.slice(-7)
}

export function InterviewPage() {
  usePageTitle("AI 数字分身")
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage])
  const [draft, setDraft] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorInfo, setErrorInfo] = useState<ErrorState>(null)
  const [usage, setUsage] = useState(readTodayUsage)

  const nextIdRef = useRef(1)
  const requestSeqRef = useRef(0)
  const abortRef = useRef<AbortController | null>(null)
  const messagesRef = useRef<HTMLDivElement>(null)

  const usedToday = usage.date === getTodayKey() ? usage.count : 0
  const remaining = Math.max(0, interview.dailyLimit - usedToday)
  const isQuotaReached = remaining <= 0

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usage))
    } catch {
      // 忽略本地存储写入失败
    }
  }, [usage])

  useEffect(() => {
    const container = messagesRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages, isLoading, errorInfo])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  async function ask(question: string, appendUser = true) {
    const text = question.trim()
    if (!text || isLoading) {
      return
    }
    if (isQuotaReached) {
      setErrorInfo({
        text: `今日演示次数已用完（${interview.dailyLimit} 次/浏览器），欢迎明天再来，或通过主页电话、邮箱直接联系王君升。`,
        retryQuestion: "",
      })
      return
    }

    const baseMessages: ChatMessage[] = appendUser
      ? [...messages, { id: nextIdRef.current++, role: "user", text }]
      : messages

    const seq = ++requestSeqRef.current
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    const timer = window.setTimeout(() => controller.abort(), 75_000)

    setMessages(baseMessages)
    setDraft("")
    setErrorInfo(null)
    setIsLoading(true)
    setUsage({ date: getTodayKey(), count: usedToday + 1 })

    try {
      const response = await fetch("/.netlify/functions/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: buildApiMessages(baseMessages, text) }),
        signal: controller.signal,
      })

      const data = (await response.json().catch(() => null)) as ApiPayload | null
      const reply = typeof data?.reply === "string" ? data.reply.trim() : ""
      if (!response.ok || !reply) {
        const serverError = typeof data?.error === "string" && data.error.trim() ? data.error : ""
        throw new Error(
          serverError ||
            (response.ok
              ? "模型返回内容为空，请点击重试。"
              : `接口暂时不可用（HTTP ${response.status}）。请确认后端 Functions 已启动或已部署到 Netlify。`),
        )
      }

      if (seq !== requestSeqRef.current) return
      setMessages((current) => [...current, { id: nextIdRef.current++, role: "assistant", text: reply }])
    } catch (error) {
      if (seq !== requestSeqRef.current) return
      const isAbort = error instanceof DOMException && error.name === "AbortError"
      const message = isAbort
        ? "等待回答超时了，可能是模型思考较久。请点击下方“重试上一条”再试一次。"
        : error instanceof Error && error.message
          ? error.message
          : "网络连接异常，请检查网络后点击重试。"
      setErrorInfo({ text: message, retryQuestion: text })
    } finally {
      window.clearTimeout(timer)
      if (seq === requestSeqRef.current) {
        setIsLoading(false)
      }
    }
  }

  function clearChat() {
    requestSeqRef.current += 1
    abortRef.current?.abort()
    nextIdRef.current = 1
    setMessages([welcomeMessage])
    setDraft("")
    setErrorInfo(null)
    setIsLoading(false)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(draft)
  }

  return (
    <div className="page">
      <header className="page-intro">
        <p className="eyebrow">{interview.eyebrow}</p>
        <h1>{interview.title}</h1>
        <p className="lead">{interview.lead}</p>
      </header>

      <section className="chat" aria-label="AI 数字分身对话">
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

          {isLoading && (
            <article className="bubble assistant pending-bubble">
              <p className="bubble-role">{interview.assistantLabel}</p>
              <p className="bubble-text">
                <span className="typing-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                {interview.thinkingText}
              </p>
            </article>
          )}

          {errorInfo && !isLoading && (
            <div className="chat-error" role="alert">
              <p>{errorInfo.text}</p>
              <div className="error-actions">
                {errorInfo.retryQuestion && (
                  <button
                    type="button"
                    onClick={() => void ask(errorInfo.retryQuestion, false)}
                    disabled={isQuotaReached}
                  >
                    {interview.retryLabel}
                  </button>
                )}
                <button type="button" className="error-secondary" onClick={() => setErrorInfo(null)}>
                  {interview.closeErrorLabel}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="suggestions">
          <div className="suggestions-head">
            <p>
              {interview.recommendLabel}
              <span className="quota-inline">
                {interview.quotaLabel} {remaining}/{interview.dailyLimit}
              </span>
            </p>
            <button
              type="button"
              className="clear-button"
              onClick={clearChat}
              disabled={messages.length === 1 && !draft && !errorInfo}
            >
              {interview.clearLabel}
            </button>
          </div>
          <div className="chips">
            {interview.items.map((item) => (
              <button
                key={item.question}
                type="button"
                disabled={isLoading || isQuotaReached}
                onClick={() => void ask(item.question)}
              >
                {item.question}
              </button>
            ))}
          </div>
        </div>

        <form className="composer" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="question">
            输入面试问题
          </label>
          <input
            id="question"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={
              isQuotaReached ? "今日演示次数已用完，欢迎通过电话或邮箱联系" : interview.inputPlaceholder
            }
            maxLength={800}
          />
          <button
            type="submit"
            disabled={isLoading || isQuotaReached || draft.trim().length === 0}
          >
            {isLoading ? interview.thinkingLabel : interview.sendLabel}
          </button>
        </form>
      </section>
    </div>
  )
}
