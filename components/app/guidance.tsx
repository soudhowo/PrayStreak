"use client"

import { Send } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { AI_GUIDANCE_ENABLED } from "@/lib/features"
import { cn } from "@/lib/utils"
import { Screen } from "./screen"

interface Message {
  role: "user" | "assistant"
  content: string
  /** A prepared answer, shown when the AI service is unavailable. */
  prepared?: boolean
}

const QUESTIONS = [
  "What does the Quran say about patience?",
  "How should I handle difficulties in life?",
  "What are the qualities of a good Muslim?",
  "What does the Quran teach about forgiveness?",
  "How can I strengthen my relationship with Allah?",
  "What does the Quran say about helping others?",
  "How should I deal with anxiety and worry?",
  "What does the Quran teach about gratitude?",
]

function Verse() {
  return (
    <figure className="mt-10 max-w-[60ch]">
      <blockquote className="text-lg">
        “And whoever relies upon Allah, then He is sufficient for him. Indeed, Allah will accomplish His purpose.”
      </blockquote>
      <figcaption className="mt-1 text-muted-foreground">Quran 65:3</figcaption>
    </figure>
  )
}

export function Guidance({ online }: { online: boolean }) {
  return AI_GUIDANCE_ENABLED ? <GuidanceChat online={online} /> : <GuidanceComingSoon />
}

function GuidanceComingSoon() {
  return (
    <Screen title="Quran guidance" lead={<p className="mt-1.5 max-w-[60ch]">Coming soon.</p>}>
      <p className="max-w-[60ch]">
        You will be able to ask questions here and get answers with verses from the Quran. For now, please ask a qualified scholar.
      </p>
      <Verse />
    </Screen>
  )
}

function GuidanceChat({ online }: { online: boolean }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "end" })
  }, [messages, busy])

  const ask = async (thread: Message[]) => {
    setMessages(thread)
    setError(null)
    setBusy(true)
    try {
      const response = await fetch("/api/quran-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: thread.map(({ role, content }) => ({ role, content })) }),
      })
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.error ?? "The answer could not be loaded. Try again.")
      }
      const prepared = response.headers.get("X-Answer-Source") === "prepared"
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
      let content = ""
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        content += value
        setMessages([...thread, { role: "assistant", content, prepared }])
      }
      if (!content) throw new Error("No answer came back. Try again.")
    } catch (e) {
      setError(e instanceof TypeError ? "The connection dropped. Check it and try again." : (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const send = (question: string) => {
    const content = question.trim()
    if (!content || busy) return
    setInput("")
    ask([...messages, { role: "user", content }])
  }
  const lastQuestion = messages.findLastIndex((m) => m.role === "user")

  const form = (
        <form
          className={cn("flex items-end gap-2", messages.length > 0 && "mt-7")}
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <label className="grid flex-1 gap-1.5">
            <span className="font-semibold">Your question</span>
            <input className="field" value={input} maxLength={1000} onChange={(e) => setInput(e.target.value)} />
          </label>
          <Button type="submit" disabled={busy || !online || !input.trim()}>
            <Send aria-hidden="true" /> Ask
          </Button>
        </form>
  )

  return (
    <Screen
      title="Quran guidance"
      lead={
        <p className="mt-1.5 max-w-[60ch]">
          Answers are written by AI and can misquote. Check every verse in a Quran, and ask a qualified scholar about rulings.
        </p>
      }
    >
      <div className="max-w-3xl">
        {messages.length === 0 && (
          <>
            {form}
            <h2 className="mt-9 mb-3 text-xl">Or start with one of these</h2>
            <ul className="grid border-t sm:grid-cols-2 sm:gap-x-8">
              {QUESTIONS.map((q) => (
                <li key={q} className="border-b">
                  <button type="button" disabled={!online} onClick={() => send(q)} className="min-h-14 w-full cursor-pointer py-3 text-left hover:text-primary hover:underline hover:underline-offset-4 disabled:cursor-default disabled:opacity-60">
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div role="log" aria-label="Conversation" aria-busy={busy} className="grid gap-6">
          {messages.map((m, i) => (
            <div key={i} className={cn(m.role === "user" && "justify-self-end rounded-md bg-muted px-4 py-3 sm:max-w-[80%]")}>
              <p className="sr-only">{m.role === "user" ? "You" : "Answer"}</p>
              {m.prepared && <p className="mb-1 text-muted-foreground">Prepared answer. The AI service is not available right now.</p>}
              <p className="max-w-[68ch] whitespace-pre-wrap">{m.content}</p>
            </div>
          ))}
          {busy && messages.at(-1)?.role === "user" && <p className="text-muted-foreground">Looking for relevant verses</p>}
        </div>
        {error && (
          <div role="alert" className="mt-5 flex flex-wrap items-center gap-3">
            <p className="text-destructive">{error}</p>
            <Button variant="outline" onClick={() => ask(messages.slice(0, lastQuestion + 1))}>
              Try again
            </Button>
          </div>
        )}
        {!online && <p role="status" className="mt-5">You are offline. Guidance needs a connection.</p>}
        {messages.length > 0 && form}
        <div ref={end} className="scroll-mb-28" />
        {messages.length === 0 && (
          <Verse />
        )}
      </div>
    </Screen>
  )
}
