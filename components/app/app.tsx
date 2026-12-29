"use client"

import { BookOpen, CalendarDays, Compass, Settings as SettingsIcon, Sun } from "lucide-react"
import { useEffect, useState } from "react"
import { useStore } from "@/lib/store"
import { todayFor } from "@/lib/times"
import { cn } from "@/lib/utils"
import { Guidance } from "./guidance"
import { History } from "./history"
import { Settings } from "./settings"
import { Today } from "./today"
import { Tools } from "./tools"
import { useReminders } from "./use-reminders"

const VIEWS = [
  { id: "today", label: "Today", icon: Sun },
  { id: "history", label: "History", icon: CalendarDays },
  { id: "tools", label: "Tools", icon: Compass },
  { id: "guidance", label: "Guidance", icon: BookOpen },
  { id: "settings", label: "Settings", icon: SettingsIcon },
] as const
export type View = (typeof VIEWS)[number]["id"]

export interface InstallPrompt extends Event {
  prompt: () => Promise<unknown>
}

export default function App() {
  const store = useStore()
  const [view, setView] = useState<View>("today")
  const [now, setNow] = useState(() => new Date())
  const [selected, setSelected] = useState<string | null>(null)
  const [online, setOnline] = useState(true)
  const [install, setInstall] = useState<InstallPrompt | null>(null)

  useEffect(() => {
    const readHash = () => {
      setView(VIEWS.find((v) => v.id === location.hash.slice(1))?.id ?? "today")
      window.scrollTo(0, 0)
    }
    const tick = () => setNow(new Date())
    const readOnline = () => setOnline(navigator.onLine)
    const onInstall = (e: Event) => {
      e.preventDefault()
      setInstall(e as InstallPrompt)
    }
    const onInstalled = () => setInstall(null)
    readHash()
    readOnline()
    const timer = setInterval(tick, 5000)
    window.addEventListener("hashchange", readHash)
    window.addEventListener("online", readOnline)
    window.addEventListener("offline", readOnline)
    window.addEventListener("beforeinstallprompt", onInstall)
    window.addEventListener("appinstalled", onInstalled)
    document.addEventListener("visibilitychange", tick)
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {})
    return () => {
      clearInterval(timer)
      window.removeEventListener("hashchange", readHash)
      window.removeEventListener("online", readOnline)
      window.removeEventListener("offline", readOnline)
      window.removeEventListener("beforeinstallprompt", onInstall)
      window.removeEventListener("appinstalled", onInstalled)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [])

  const state = store?.state ?? null
  const today = state ? todayFor(now, state.settings) : ""
  useReminders(state, today, now)
  const go = (next: View) => {
    location.hash = next
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[14rem_minmax(0,1fr)]">
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 bg-brick-deep pb-[env(safe-area-inset-bottom)] text-plaster [--ring:#f0c35a] lg:static lg:px-3"
      >
        <div className="lg:sticky lg:top-0 lg:pt-10">
        <p className="mb-7 hidden px-3 text-2xl font-bold lg:block">PrayStreak</p>
        <ul className="grid grid-cols-5 lg:grid-cols-1 lg:gap-1">
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={view === id ? "page" : undefined}
                className={cn(
                  "flex min-h-15 flex-col items-center justify-center gap-0.5 text-sm -outline-offset-4 hover:bg-brick lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-md lg:px-3 lg:text-lg",
                  view === id && "bg-plaster font-semibold text-[#35190f] hover:bg-plaster",
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
                {label}
              </a>
            </li>
          ))}
        </ul>
        </div>
      </nav>
      <main className="pb-24 lg:pb-8">
        {store?.saveFailed && (
          <p role="alert" className="bg-destructive px-5 py-3 text-background">
            This browser refused to save your last change. Free up storage or leave private browsing, then try again.
          </p>
        )}
        <p className="bg-brick px-5 pt-5 text-lg font-bold text-plaster lg:hidden">PrayStreak</p>
        {!state ? (
          <div className="on-brick h-72" role="status">
            <span className="sr-only">Loading your prayers</span>
          </div>
        ) : (
          <>
            {view === "today" && (
              <Today
                state={state}
                today={today}
                now={now}
                go={go}
                openDay={(key) => {
                  setSelected(key)
                  go("history")
                }}
              />
            )}
            {view === "history" && (
              <History state={state} today={today} now={now} selected={selected ?? today} select={setSelected} />
            )}
            {view === "tools" && <Tools state={state} today={today} />}
            {view === "settings" && <Settings state={state} today={today} install={install} />}
            {/* Stays mounted so a conversation survives a look at another screen. */}
            <div hidden={view !== "guidance"}>
              <Guidance online={online} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}
