"use client"

import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  addDays, EXCUSE_LABELS, excuseFor, insights, PRAYER_NAMES, PRAYERS, changeQada, qadaOwed, setExcuse, STATUS_LABELS,
  streaks, totalPrayed, type AppState, type Excuse,
} from "@/lib/records"
import { update } from "@/lib/store"
import { hijri } from "@/lib/times"
import { cn } from "@/lib/utils"
import { DayLog } from "./day-log"
import { DayWindow, PrayerWindow } from "./qamariya"
import { Screen, Section } from "./screen"

const format = (key: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(undefined, { timeZone: "UTC", ...options }).format(new Date(`${key}T00:00:00Z`))

const WEEKDAYS = Array.from({ length: 7 }, (_, i) => addDays("2026-03-01", i)) // starts on a Sunday
const MILESTONES = [3, 7, 30, 100]

function shiftMonth(monthStart: string, by: number) {
  const [y, m] = monthStart.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 10)
}

interface Props {
  state: AppState
  today: string
  now: Date
  selected: string
  select: (key: string) => void
}

export function History({ state, today, now, selected, select }: Props) {
  const month = `${selected.slice(0, 7)}-01`
  const nextMonth = shiftMonth(month, 1)
  const days: string[] = []
  for (let key = month; key < nextMonth; key = addDays(key, 1)) days.push(key)
  const lead = new Date(`${month}T00:00:00Z`).getUTCDay()
  const excuse = excuseFor(state, selected, today)
  const streak = streaks(state, today)

  const describe = (key: string) => {
    const reason = excuseFor(state, key, today)
    const logged = PRAYERS.filter((p) => state.days[key]?.prayers[p])
    const list = logged.map((p) => `${PRAYER_NAMES[p].en} ${STATUS_LABELS[state.days[key].prayers[p]!].toLowerCase()}`)
    return [format(key, { weekday: "long", day: "numeric", month: "long" }), reason && "excused", list.join(", ") || "nothing logged"]
      .filter(Boolean)
      .join(", ")
  }

  return (
    <Screen
      title="History"
      lead={
        <p className="mt-1.5 text-lg">
          {totalPrayed(state)} prayers logged. Best streak: {streak.best} {streak.best === 1 ? "day" : "days"}.
        </p>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <section aria-label="Calendar">
          <div className="on-brick rounded-md px-3 pt-3 pb-4 sm:px-5">
            <div className="mb-2 flex items-center justify-between">
              <Button variant="ghost" size="icon" className="hover:bg-brick-deep" aria-label="Previous month" onClick={() => select(shiftMonth(month, -1))}>
                <ChevronLeft />
              </Button>
              <h2 className="text-xl">{format(month, { month: "long", year: "numeric" })}</h2>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-brick-deep"
                aria-label="Next month"
                disabled={nextMonth > today}
                onClick={() => select(nextMonth)}
              >
                <ChevronRight />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAYS.map((d) => (
                <span key={d} aria-hidden="true" className="pb-1 text-sm">
                  {format(d, { weekday: "short" })}
                </span>
              ))}
              {days.map((key, i) => (
                <button
                  key={key}
                  type="button"
                  disabled={key > today}
                  aria-label={describe(key)}
                  aria-pressed={key === selected}
                  onClick={() => select(key)}
                  style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
                  className={cn(
                    "grid min-h-14 cursor-pointer place-items-center rounded-md px-1 py-1.5 hover:bg-brick-deep disabled:cursor-default disabled:opacity-45 disabled:hover:bg-transparent",
                    key === selected && "bg-brick-deep outline-2 outline-plaster",
                  )}
                >
                  <DayWindow day={state.days[key]} excuse={excuseFor(state, key, today)} className="w-full max-w-12" />
                  <span className={cn("text-sm tabular-nums", key === today && "font-bold underline underline-offset-4")}>
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <Legend />
        </section>

        <Section title={selected === today ? "Today" : format(selected, { weekday: "long", day: "numeric", month: "long" })}>
          <p className="-mt-2 mb-3 text-muted-foreground">{hijri(selected, state.settings.hijriOffset).label}</p>
          <DayLog key={selected} state={state} dayKey={selected} today={today} now={now} excuse={excuse} />
          <label className="mt-4 grid gap-1.5">
            <span className="font-semibold">Excused day</span>
            <select
              className="field"
              value={excuse ?? ""}
              onChange={(e) => {
                const value = (e.target.value || undefined) as Excuse | undefined
                update((s) => setExcuse(s, selected, value))
              }}
            >
              <option value="">Not excused</option>
              {(Object.keys(EXCUSE_LABELS) as Excuse[]).map((r) => (
                <option key={r} value={r}>
                  {EXCUSE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
        </Section>

        <Qada state={state} />
        <div className="grid content-start gap-10">
          <Insights state={state} today={today} />
          <Section title="Milestones">
          <ul className="flex flex-wrap gap-x-7 gap-y-4">
            {MILESTONES.map((n) => (
              <li key={n} className="grid justify-items-center gap-1">
                <PrayerWindow status={streak.best >= n ? "ontime" : undefined} className="w-16 [--window-back:var(--input)]" />
                <span className="font-semibold">{n} days</span>
                <span className="text-muted-foreground">{streak.best >= n ? "Reached" : `${n - streak.best} to go`}</span>
              </li>
            ))}
          </ul>
          </Section>
        </div>
      </div>
    </Screen>
  )
}

function Legend() {
  const items = [
    { label: "Prayed", node: <PrayerWindow status="ontime" className="w-8" /> },
    { label: "Late", node: <PrayerWindow status="late" className="w-8" /> },
    { label: "Missed", node: <PrayerWindow status="missed" className="w-8" /> },
    { label: "Not logged", node: <PrayerWindow className="w-8" /> },
    { label: "Excused", node: <DayWindow excuse="travel" className="w-8" /> },
  ]
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-2">
          {i.node}
          {i.label}
        </li>
      ))}
    </ul>
  )
}

function Qada({ state }: { state: AppState }) {
  return (
    <Section title="Prayers to make up">
      <p className="mb-3">
        Missed prayers join this list on their own. Add older ones with plus, and tap minus each time you make one up.
      </p>
      <ul className="border-t">
        {PRAYERS.map((p) => {
          const owed = qadaOwed(state, p)
          const name = PRAYER_NAMES[p].en
          return (
            <li key={p} className="flex items-center gap-2 border-b py-2">
              <span className="flex-1 text-lg font-semibold">{name}</span>
              <Button variant="outline" size="icon" disabled={owed === 0} aria-label={`Made up one ${name}`} onClick={() => update((s) => changeQada(s, p, -1))}>
                <Minus />
              </Button>
              <output aria-label={`${name} to make up`} className="w-12 text-center text-lg tabular-nums">
                {owed}
              </output>
              <Button variant="outline" size="icon" aria-label={`Add one ${name}`} onClick={() => update((s) => changeQada(s, p, 1))}>
                <Plus />
              </Button>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-muted-foreground">Prayers missed during a period are not added. For your own case, ask a scholar.</p>
    </Section>
  )
}

function Insights({ state, today }: { state: AppState; today: string }) {
  const rows = insights(state, today)
  const logged = rows.reduce((n, r) => n + r.logged, 0)
  const hardest = [...rows].sort((a, b) => b.missed - a.missed)[0]
  const latest = [...rows].sort((a, b) => b.late - a.late)[0]
  return (
    <Section title="Last 30 days">
      {logged < 5 ? (
        <p>Log a full day and you will see which prayers need the most attention.</p>
      ) : (
        <>
          <p className="mb-3">
            {hardest.missed > 0
              ? `${PRAYER_NAMES[hardest.prayer].en} is the prayer you miss most.`
              : latest.late > 0
                ? `Nothing missed. ${PRAYER_NAMES[latest.prayer].en} is most often late.`
                : "Nothing missed and nothing late. Mashallah."}
          </p>
          <table className="w-full text-right tabular-nums">
            <thead>
              <tr className="border-b">
                <th scope="col" className="py-2 text-left font-semibold">Prayer</th>
                <th scope="col" className="py-2 font-semibold">On time</th>
                <th scope="col" className="py-2 font-semibold">Late</th>
                <th scope="col" className="py-2 font-semibold">Missed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.prayer} className="border-b">
                  <th scope="row" className="py-2.5 text-left font-semibold">{PRAYER_NAMES[r.prayer].en}</th>
                  <td>{r.ontime}</td>
                  <td>{r.late}</td>
                  <td>{r.missed}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.some((r) => r.prayed > 0) && (
            <p className="mt-3 text-muted-foreground">
              Prayers logged before timing was recorded are left out of this table.
            </p>
          )}
        </>
      )}
    </Section>
  )
}
