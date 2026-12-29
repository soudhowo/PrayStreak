"use client"

import { Button } from "@/components/ui/button"
import {
  addDays, dayKeyIn, endPause, EXCUSE_LABELS, excuseFor, PRAYER_NAMES, PRAYERS, qadaOwed, setExcuse, setFast,
  startPause, streaks, wasPrayed, type AppState, type Excuse,
} from "@/lib/records"
import { update } from "@/lib/store"
import { clock, countdown, hijri, nextPrayer, timesFor } from "@/lib/times"
import type { View } from "./app"
import { DayLog } from "./day-log"
import { LocationForm } from "./location-form"
import { PrayerWindow } from "./qamariya"
import { Screen, Section } from "./screen"

interface Props {
  state: AppState
  today: string
  now: Date
  openDay: (key: string) => void
  go: (view: View) => void
}

const gregorian = new Intl.DateTimeFormat(undefined, { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" })

export function Today({ state, today, now, openDay, go }: Props) {
  const { settings } = state
  const day = state.days[today]
  const excuse = excuseFor(state, today, today)
  const next = nextPrayer(now, today, settings)
  const date = hijri(today, settings.hijriOffset)
  const streak = streaks(state, today)
  const prayed = PRAYERS.filter((p) => wasPrayed(day?.prayers[p])).length
  const owed = PRAYERS.reduce((n, p) => n + qadaOwed(state, p), 0)
  const yesterday = addDays(today, -1)
  const unlogged = PRAYERS.filter((p) => !state.days[yesterday]?.prayers[p])
  const remind =
    unlogged.length > 0 &&
    !excuseFor(state, yesterday, today) &&
    Object.keys(state.days).some((k) => k < today && k >= addDays(today, -7))

  const lead = (
    <>
      <p className="mt-1.5 text-lg">
        {next && settings.location
          ? `${clock(next.at, settings)}, ${settings.location.label}`
          : "Prayer times are worked out on your device."}
      </p>
      <div className="mt-6 grid max-w-md grid-cols-5 gap-3">
        {PRAYERS.map((p) => (
          <PrayerWindow key={p} status={day?.prayers[p]} className="w-full" />
        ))}
      </div>
      <p className="mt-4 flex flex-wrap justify-between gap-x-6">
        <span>{prayed === 5 ? "All five prayed. Alhamdulillah." : `${prayed} of 5 prayed today`}</span>
        <span>
          {gregorian.format(new Date(`${today}T00:00:00Z`))}, {date.label}
        </span>
      </p>
    </>
  )

  return (
    <Screen
      title={
        next
          ? `${PRAYER_NAMES[next.prayer].en} in ${countdown(now, next.at)}`
          : settings.location
            ? "Times unavailable here"
            : "Set your location"
      }
      lead={lead}
    >
      <div className="grid gap-9 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <div className="grid content-start gap-7">
          {!settings.location && <LocationForm />}
          {remind && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-muted px-4 py-3">
              <p>
                Yesterday has {unlogged.length} {unlogged.length === 1 ? "prayer" : "prayers"} not logged.
              </p>
              <Button variant="outline" onClick={() => openDay(yesterday)}>
                Fill in yesterday
              </Button>
            </div>
          )}
          <Section title="Today's prayers">
            <DayLog state={state} dayKey={today} today={today} now={now} excuse={excuse} />
          </Section>
        </div>

        <div className="grid content-start gap-9">
          {date.month === 9 && <Ramadan state={state} today={today} now={now} hijriDay={date.day} />}
          <section className="rounded-md bg-night px-5 py-5 text-plaster" aria-label="Streak">
            <p className="text-2xl font-bold">
              {streak.current} {streak.current === 1 ? "day" : "days"}
            </p>
            <p>
              {streak.current === 0
                ? "Pray all five today to start a streak."
                : `in a row, ${streak.onTime} fully on time. Best: ${streak.best}.`}
            </p>
            {remind && streak.current > 0 && <p className="mt-2">Fill in yesterday to keep it going.</p>}
            {excuse && <p className="mt-2">Paused today. Your streak is safe.</p>}
          </section>
          <Section title="Prayers to make up">
            <p>{owed === 0 ? "None on your list." : `${owed} on your qada list.`}</p>
            <Button variant="outline" className="mt-3" onClick={() => go("history")}>
              Open qada list
            </Button>
          </Section>
          <Pause state={state} today={today} excuse={excuse} />
        </div>
      </div>
    </Screen>
  )
}

function Ramadan({ state, today, now, hijriDay }: { state: AppState; today: string; now: Date; hijriDay: number }) {
  const times = timesFor(today, state.settings)
  const fast = state.days[today]?.fast
  const start = addDays(today, 1 - hijriDay)
  const month = Object.entries(state.days).filter(([k]) => k >= start && k <= today)
  const fasted = month.filter(([, d]) => d.fast === "fasted").length
  const missed = month.filter(([, d]) => d.fast === "missed").length
  const phase = !times ? null : now < times.fajr ? "suhoor" : now < times.maghrib ? "iftar" : "done"

  return (
    <Section title={`Ramadan, day ${hijriDay}`}>
      {times && (
        <p className="text-lg font-semibold">
          {phase === "suhoor" && `Suhoor ends in ${countdown(now, times.fajr)}, at ${clock(times.fajr, state.settings)}`}
          {phase === "iftar" && `Iftar in ${countdown(now, times.maghrib)}, at ${clock(times.maghrib, state.settings)}`}
          {phase === "done" && `Iftar was at ${clock(times.maghrib, state.settings)}`}
        </p>
      )}
      <div role="group" aria-label="Today's fast" className="mt-3 flex flex-wrap gap-2">
        {(["fasted", "missed"] as const).map((value) => (
          <Button
            key={value}
            variant={fast === value ? "default" : "outline"}
            aria-pressed={fast === value}
            onClick={() => update((s) => setFast(s, today, fast === value ? undefined : value))}
          >
            {value === "fasted" ? "Fasting today" : "Not fasting"}
          </Button>
        ))}
      </div>
      <p className="mt-3 text-muted-foreground">
        {fasted} fasted, {missed} not fasted this month.
      </p>
    </Section>
  )
}

function Pause({ state, today, excuse }: { state: AppState; today: string; excuse?: Excuse }) {
  if (state.pause) {
    return (
      <Section title="Streak paused">
        <p>
          {EXCUSE_LABELS[state.pause.reason]}, since{" "}
          {new Intl.DateTimeFormat(undefined, { timeZone: "UTC", day: "numeric", month: "long" }).format(
            new Date(`${state.pause.since}T00:00:00Z`),
          )}
          .
        </p>
        <Button className="mt-3" variant="outline" onClick={() => update((s) => endPause(s, dayKeyNow(s)))}>
          End pause
        </Button>
      </Section>
    )
  }
  return (
    <Section title="Pause the streak">
      {excuse ? (
        <>
          <p>Today is excused: {EXCUSE_LABELS[excuse].toLowerCase()}.</p>
          <Button className="mt-3" variant="outline" onClick={() => update((s) => setExcuse(s, today, undefined))}>
            Remove
          </Button>
        </>
      ) : (
        <>
          <p>Paused days never break a streak. Only you can see the reason.</p>
          <div role="group" aria-label="Reason" className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(EXCUSE_LABELS) as Excuse[]).map((reason) => (
              <Button key={reason} variant="outline" onClick={() => update((s) => startPause(s, reason, today))}>
                {EXCUSE_LABELS[reason]}
              </Button>
            ))}
          </div>
        </>
      )}
    </Section>
  )
}

// The button may be pressed after midnight on a page opened the day before.
const dayKeyNow = (s: AppState) => dayKeyIn(new Date(), s.settings.location?.timeZone)
