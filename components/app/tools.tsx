"use client"

import { RotateCcw, Undo2 } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import type { AppState } from "@/lib/records"
import { update } from "@/lib/store"
import { compassPoint, qiblaBearing } from "@/lib/times"
import { LocationForm } from "./location-form"
import { Screen, Section } from "./screen"

export function Tools({ state, today }: { state: AppState; today: string }) {
  return (
    <Screen title="Qibla and tasbih">
      <div className="grid gap-12 lg:grid-cols-2">
        <QiblaSection state={state} />
        <Tasbih state={state} today={today} />
      </div>
    </Screen>
  )
}

interface CompassEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number
}
type PermissionedOrientation = { requestPermission?: () => Promise<"granted" | "denied"> }

function useCompass() {
  const [heading, setHeading] = useState<number | null>(null)
  const [status, setStatus] = useState<"off" | "waiting" | "on" | "denied" | "none">("off")

  const start = useCallback(async () => {
    if (!("DeviceOrientationEvent" in window)) return setStatus("none")
    const ask = (DeviceOrientationEvent as unknown as PermissionedOrientation).requestPermission
    try {
      if (ask && (await ask()) !== "granted") return setStatus("denied")
    } catch {
      return setStatus("denied")
    }
    setStatus("waiting")
  }, [])

  const listening = status === "waiting" || status === "on"
  useEffect(() => {
    if (!listening) return
    const onTurn = (event: Event) => {
      const e = event as CompassEvent
      const raw = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null)
      if (raw === null) return
      setHeading((raw + (screen.orientation?.angle ?? 0) + 360) % 360)
      setStatus("on")
    }
    const name = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation"
    window.addEventListener(name, onTurn)
    const timer = setTimeout(() => setStatus((s) => (s === "waiting" ? "none" : s)), 3000)
    return () => {
      window.removeEventListener(name, onTurn)
      clearTimeout(timer)
    }
  }, [listening])

  return { heading: status === "on" ? heading : null, status, start }
}

function QiblaSection({ state }: { state: AppState }) {
  const { location } = state.settings
  const { heading, status, start } = useCompass()
  if (!location) {
    return (
      <Section title="Qibla">
        <p className="mb-4">The qibla direction depends on where you are.</p>
        <LocationForm />
      </Section>
    )
  }
  const bearing = qiblaBearing(location.lat, location.lng)
  const turn = heading === null ? null : ((bearing - heading + 540) % 360) - 180
  const facing = turn !== null && Math.abs(turn) <= 5

  return (
    <Section title="Qibla">
      <p>
        {Math.round(bearing)}° from north, towards the {compassPoint(bearing)}, from {location.label.replace(/^(Near|Your)/, (w) => w.toLowerCase())}.
      </p>
      <svg viewBox="-110 -110 220 220" className="mx-auto my-5 w-full max-w-72" role="img" aria-label={`Compass dial. Qibla is at ${Math.round(bearing)} degrees.`}>
        <circle r="104" fill="var(--brick)" />
        <circle r="84" fill="var(--background)" />
        <g transform={`rotate(${-(heading ?? 0)})`}>
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d="M-5 -86L0 -98L5 -86Z" fill="var(--plaster)" transform={`rotate(${i * 15})`} />
          ))}
          {["N", "E", "S", "W"].map((label, i) => (
            <g key={label} transform={`rotate(${i * 90}) translate(0 -68)`}>
              <text textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="600" fill="var(--foreground)" transform={`rotate(${(heading ?? 0) - i * 90})`}>
                {label}
              </text>
            </g>
          ))}
          <g transform={`rotate(${bearing})`}>
            <path d="M0 40V-34" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round" />
            <path d="M-15 -28L0 -56L15 -28Z" fill="var(--primary)" />
          </g>
        </g>
      </svg>
      <div className="text-center">
        <p role="status" className="min-h-7 text-lg font-semibold">
          {facing && "You are facing the qibla."}
          {turn !== null && !facing && `Turn ${turn > 0 ? "right" : "left"}`}
        </p>
        {(status === "off" || status === "denied") && (
          <Button variant="outline" onClick={start}>
            Use the live compass
          </Button>
        )}
        {status === "waiting" && <p>Reading the compass</p>}
        {status === "denied" && <p className="mt-2 text-destructive">Motion access was refused. Allow it, then try again.</p>}
        {status === "none" && <p>This device has no compass. The dial is drawn with north at the top.</p>}
        {status === "on" && (
          <p className="text-muted-foreground">Hold the phone flat, away from metal. Phone compasses can be several degrees off.</p>
        )}
      </div>
    </Section>
  )
}

const PHRASES = [
  { ar: "سبحان الله", en: "SubhanAllah", target: 33 },
  { ar: "الحمد لله", en: "Alhamdulillah", target: 33 },
  { ar: "الله أكبر", en: "Allahu akbar", target: 34 },
]
const FREE = 3

function Tasbih({ state, today }: { state: AppState; today: string }) {
  const { step, count, days } = state.tasbih
  const phrase = PHRASES[step]
  const done = !!phrase && count >= phrase.target

  const tap = () => {
    if (done && step < 2) {
      update((s) => ({
        ...s,
        tasbih: { step: step + 1, count: 1, days: { ...s.tasbih.days, [today]: (s.tasbih.days[today] ?? 0) + 1 } },
      }))
      return
    }
    if (done) return
    if (phrase && count + 1 === phrase.target) navigator.vibrate?.(120)
    update((s) => ({
      ...s,
      tasbih: { ...s.tasbih, count: s.tasbih.count + 1, days: { ...s.tasbih.days, [today]: (s.tasbih.days[today] ?? 0) + 1 } },
    }))
  }
  const undo = () =>
    update((s) => ({
      ...s,
      tasbih: { ...s.tasbih, count: Math.max(0, s.tasbih.count - 1), days: { ...s.tasbih.days, [today]: Math.max(0, (s.tasbih.days[today] ?? 0) - 1) } },
    }))
  const start = (next: number) => update((s) => ({ ...s, tasbih: { ...s.tasbih, step: next, count: 0 } }))

  return (
    <Section title="Tasbih">
      <div role="group" aria-label="Phrase" className="flex flex-wrap gap-2">
        {[...PHRASES.map((p) => p.en), "Free count"].map((label, i) => (
          <Button key={label} variant={i === step ? "default" : "outline"} aria-pressed={i === step} onClick={() => start(i)}>
            {label}
          </Button>
        ))}
      </div>
      <button
        type="button"
        onClick={tap}
        disabled={done && step === 2}
        className="on-brick mt-5 grid min-h-64 w-full cursor-pointer touch-manipulation place-content-center gap-2 rounded-md px-4 text-center select-none active:bg-brick-deep disabled:cursor-default"
      >
        {phrase && (
          <span lang="ar" dir="rtl" className="text-3xl">
            {phrase.ar}
          </span>
        )}
        <span className="text-6xl leading-none font-bold tabular-nums">{count}</span>
        <span className="text-lg">
          {step === FREE ? "Tap to count" : !done ? `of ${phrase.target}, tap to count` : step < 2 ? `Tap to go on to ${PHRASES[step + 1].en}` : "Complete"}
        </span>
      </button>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p>{(days[today] ?? 0).toLocaleString()} today</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={undo} disabled={count === 0}>
            <Undo2 aria-hidden="true" /> Undo
          </Button>
          <Button variant="outline" onClick={() => start(step === FREE ? FREE : 0)} disabled={count === 0 && step !== 1 && step !== 2}>
            <RotateCcw aria-hidden="true" /> Start over
          </Button>
        </div>
      </div>
    </Section>
  )
}
