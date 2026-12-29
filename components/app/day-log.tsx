"use client"

import { Check, ChevronDown } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  addDays, PRAYER_NAMES, PRAYERS, setPrayer, STATUS_LABELS, wasPrayed,
  type AppState, type Excuse, type PrayerId, type Status,
} from "@/lib/records"
import { update } from "@/lib/store"
import { clock, timesFor, windowEnd } from "@/lib/times"
import { cn } from "@/lib/utils"
import { PrayerWindow } from "./qamariya"

const CHOICES: Status[] = ["ontime", "late", "missed"]

interface DayLogProps {
  state: AppState
  dayKey: string
  today: string
  now: Date
  excuse?: Excuse
}

export function DayLog({ state, dayKey, today, now, excuse }: DayLogProps) {
  const [open, setOpen] = useState<PrayerId | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const { settings } = state
  const times = timesFor(dayKey, settings)
  const nextFajr = timesFor(addDays(dayKey, 1), settings)?.fajr
  const isToday = dayKey === today

  const log = (prayer: PrayerId, status?: Status) => {
    update((s) => setPrayer(s, dayKey, prayer, status))
    setOpen(null)
    setAnnouncement(`${PRAYER_NAMES[prayer].en}: ${status ? STATUS_LABELS[status] : "not logged"}`)
    document.getElementById(`log-${dayKey}-${prayer}`)?.focus()
  }

  return (
    <>
      <ul className="border-t">
        {PRAYERS.map((prayer) => {
          const status = state.days[dayKey]?.prayers[prayer]
          const name = PRAYER_NAMES[prayer]
          const started = !isToday || !times || now >= times[prayer]
          const inWindow = isToday && !!times && !!nextFajr && started && now < windowEnd(prayer, times, nextFajr)
          // Travellers may combine a prayer with the one before it.
          const upcoming = !status && !started && excuse !== "travel"
          const isOpen = open === prayer
          return (
            <li key={prayer} className="border-b">
              <div className="flex min-h-[4.25rem] items-center gap-2.5 py-2 sm:gap-4">
                <PrayerWindow status={status} className="w-10 [--window-back:var(--input)] max-[359px]:hidden sm:w-11" />
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                  <span className="text-lg font-semibold">{name.en}</span>
                  <span lang="ar" dir="rtl" className="text-lg text-muted-foreground">
                    {name.ar}
                  </span>
                </div>
                {times && <time className="tabular-nums whitespace-nowrap">{clock(times[prayer], settings)}</time>}
                <div className="flex w-24 justify-end sm:w-26">
                  {upcoming ? (
                    <span className="text-muted-foreground">Not yet</span>
                  ) : inWindow && !status ? (
                    <Button id={`log-${dayKey}-${prayer}`} className="w-full" onClick={() => log(prayer, "ontime")}>
                      Prayed<span className="sr-only"> {name.en}</span>
                    </Button>
                  ) : (
                    <Button
                      id={`log-${dayKey}-${prayer}`}
                      variant={status ? "ghost" : "outline"}
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : prayer)}
                      className={cn("w-full gap-1 px-1.5", status && "justify-end px-0 has-[>svg]:px-0 hover:bg-transparent hover:underline hover:underline-offset-4", wasPrayed(status) && "text-primary")}
                    >
                      <span className="sr-only">{name.en}: </span>
                      {status ? STATUS_LABELS[status] : "Log"}
                      <ChevronDown aria-hidden="true" className={cn("transition-transform", isOpen && "rotate-180")} />
                    </Button>
                  )}
                </div>
              </div>
              {isOpen && (
                <div role="group" aria-label={`How was ${name.en} prayed?`} className="flex flex-wrap gap-2 pb-4">
                  {CHOICES.map((choice) => (
                    <Button
                      key={choice}
                      variant={status === choice ? "default" : "outline"}
                      aria-pressed={status === choice}
                      onClick={() => log(prayer, choice)}
                    >
                      {status === choice && <Check aria-hidden="true" />}
                      {STATUS_LABELS[choice]}
                    </Button>
                  ))}
                  {status && (
                    <Button variant="ghost" onClick={() => log(prayer)}>
                      Clear
                    </Button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
