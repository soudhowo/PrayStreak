"use client"

import { Download, Upload } from "lucide-react"
import { useTheme } from "next-themes"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { METHODS, stateSchema, type AppState, type MethodId } from "@/lib/records"
import { update } from "@/lib/store"
import { hijri } from "@/lib/times"
import type { InstallPrompt } from "./app"
import { LocationForm } from "./location-form"
import { Screen, Section } from "./screen"

interface Props {
  state: AppState
  today: string
  install: InstallPrompt | null
}

export function Settings({ state, today, install }: Props) {
  const { settings } = state
  const { theme, setTheme } = useTheme()
  const set = (change: Partial<AppState["settings"]>) =>
    update((s) => ({ ...s, settings: { ...s.settings, ...change } }))

  return (
    <Screen title="Settings">
      <div className="grid gap-11 lg:grid-cols-2 lg:gap-x-14">
        <Section title="Location">
          <p className="mb-4">{settings.location ? `Set to ${settings.location.label}.` : "Not set yet."}</p>
          <LocationForm current={settings.location} />
        </Section>

        <Section title="Prayer time calculation">
          <div className="grid gap-4">
            <label className="grid gap-1.5">
              <span className="font-semibold">Method</span>
              <select className="field" value={settings.method} onChange={(e) => set({ method: e.target.value as MethodId })}>
                {Object.entries(METHODS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="font-semibold">Asr time</span>
              <select className="field" value={settings.madhab} onChange={(e) => set({ madhab: e.target.value as "standard" | "hanafi" })}>
                <option value="standard">Standard (Shafi, Maliki, Hanbali)</option>
                <option value="hanafi">Hanafi</option>
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="font-semibold">Hijri date</span>
              <select className="field" value={settings.hijriOffset} onChange={(e) => set({ hijriOffset: Number(e.target.value) })}>
                {[-2, -1, 0, 1, 2].map((n) => (
                  <option key={n} value={n}>
                    {hijri(today, n).label}
                    {n === 0 ? " (calculated)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-muted-foreground">Times can differ from your mosque by a few minutes. Follow your mosque where they do.</p>
          </div>
        </Section>

        <Reminders state={state} set={set} />

        <Section title="Appearance">
          <label className="grid gap-1.5">
            <span className="font-semibold">Theme</span>
            <select className="field" value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="system">Match device</option>
              <option value="light">Day</option>
              <option value="dark">Night</option>
            </select>
          </label>
        </Section>

        <Backup state={state} />

        <Section title="Install">
          <p>Add PrayStreak to your home screen to open it like an app. Everything except Quran guidance works offline.</p>
          {install ? (
            <Button className="mt-3" onClick={() => install.prompt()}>
              Install PrayStreak
            </Button>
          ) : (
            <p className="mt-2 text-muted-foreground">
              On iPhone: Share, then Add to Home Screen. Elsewhere: look for Install in the browser menu.
            </p>
          )}
        </Section>
      </div>
    </Screen>
  )
}

function Reminders({ state, set }: { state: AppState; set: (c: Partial<AppState["settings"]>) => void }) {
  const { reminders, location } = state.settings
  const [problem, setProblem] = useState("")

  const toggle = async (on: boolean) => {
    setProblem("")
    if (!on) return set({ reminders: { ...reminders, on: false } })
    if (!("Notification" in window)) {
      return setProblem("This browser can't show notifications. On iPhone, install PrayStreak to the home screen first.")
    }
    const permission = await Notification.requestPermission()
    if (permission === "granted") set({ reminders: { ...reminders, on: true } })
    else setProblem("Notifications are blocked. Allow them for this site in your browser settings, then try again.")
  }

  return (
    <Section title="Reminders">
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-5" checked={reminders.on} disabled={!location} onChange={(e) => toggle(e.target.checked)} />
        <span className="font-semibold">Remind me at each prayer</span>
      </label>
      <label className="mt-2 grid gap-1.5">
        <span className="font-semibold">When</span>
        <select className="field" disabled={!reminders.on} value={reminders.lead} onChange={(e) => set({ reminders: { ...reminders, lead: Number(e.target.value) } })}>
          <option value={0}>At prayer time</option>
          <option value={10}>10 minutes before</option>
          <option value={20}>20 minutes before</option>
        </select>
      </label>
      <p role="alert" className="mt-3 text-destructive empty:hidden">{problem}</p>
      <p className="mt-3 text-muted-foreground">
        {location ? "Reminders only arrive while PrayStreak is open, even in the background." : "Set your location first."}
      </p>
    </Section>
  )
}

function Backup({ state }: { state: AppState }) {
  const file = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<AppState | null>(null)
  const [message, setMessage] = useState("")
  const dayCount = (s: AppState) => `${Object.keys(s.days).length} logged days`

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `praystreak-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage("Backup saved to your downloads.")
  }

  const open = async (chosen?: File) => {
    if (!chosen) return
    setMessage("")
    setPending(null)
    try {
      if (chosen.size > 5_000_000) throw new Error()
      setPending(stateSchema.parse(JSON.parse(await chosen.text())))
    } catch {
      setMessage("That file is not a PrayStreak backup. Nothing was changed.")
    }
  }

  return (
    <Section title="Backup">
      <p>Your records live only in this browser. Save a backup before you change phones or clear browser data.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={save}>
          <Download aria-hidden="true" /> Save backup
        </Button>
        <Button variant="outline" onClick={() => file.current?.click()}>
          <Upload aria-hidden="true" /> Restore backup
        </Button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          aria-label="Backup file"
          className="hidden"
          onChange={(e) => {
            open(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </div>
      {pending && (
        <div role="alertdialog" aria-label="Confirm restore" className="mt-4 rounded-md bg-muted px-4 py-4">
          <p>
            Replace the {dayCount(state)} on this device with {dayCount(pending)} from the backup? This also replaces your settings.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              autoFocus
              onClick={() => {
                update(() => pending)
                setPending(null)
                setMessage("Backup restored.")
              }}
            >
              Replace records
            </Button>
            <Button variant="outline" onClick={() => setPending(null)}>
              Keep current
            </Button>
          </div>
        </div>
      )}
      <p role="status" className="mt-3 empty:hidden">{message}</p>
      <p className="mt-3 text-muted-foreground">The file includes your prayer log, excused days and location. Keep it private.</p>
    </Section>
  )
}
