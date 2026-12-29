import { z } from "zod"

export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const
export type PrayerId = (typeof PRAYERS)[number]

export const PRAYER_NAMES: Record<PrayerId, { en: string; ar: string }> = {
  fajr: { en: "Fajr", ar: "الفجر" },
  dhuhr: { en: "Dhuhr", ar: "الظهر" },
  asr: { en: "Asr", ar: "العصر" },
  maghrib: { en: "Maghrib", ar: "المغرب" },
  isha: { en: "Isha", ar: "العشاء" },
}

/** "prayed" marks prayers logged before the app recorded timing. */
export type Status = "ontime" | "late" | "missed" | "prayed"
export type Excuse = "period" | "illness" | "travel"

export const STATUS_LABELS: Record<Status, string> = {
  ontime: "On time",
  late: "Late",
  missed: "Missed",
  prayed: "Prayed",
}
export const EXCUSE_LABELS: Record<Excuse, string> = {
  period: "Period",
  illness: "Illness",
  travel: "Travel",
}

const dayKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const count = z.number().int().min(0).max(1_000_000)
const daySchema = z.object({
  prayers: z.object({
    fajr: z.enum(["ontime", "late", "missed", "prayed"]).optional(),
    dhuhr: z.enum(["ontime", "late", "missed", "prayed"]).optional(),
    asr: z.enum(["ontime", "late", "missed", "prayed"]).optional(),
    maghrib: z.enum(["ontime", "late", "missed", "prayed"]).optional(),
    isha: z.enum(["ontime", "late", "missed", "prayed"]).optional(),
  }),
  /** "none" overrides an ongoing pause for this one day. */
  excuse: z.enum(["period", "illness", "travel", "none"]).optional(),
  fast: z.enum(["fasted", "missed"]).optional(),
})
const locationSchema = z.object({
  label: z.string().max(80),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  timeZone: z.string().max(60).refine((tz) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: tz })
      return true
    } catch {
      return false
    }
  }),
  cityId: z.string().max(60).optional(),
})
export const METHODS = {
  MuslimWorldLeague: "Muslim World League",
  UmmAlQura: "Umm al-Qura, Makkah",
  Egyptian: "Egyptian General Authority",
  Karachi: "University of Karachi",
  NorthAmerica: "ISNA, North America",
  MoonsightingCommittee: "Moonsighting Committee",
  Turkey: "Diyanet, Turkey",
  Dubai: "Dubai",
  Qatar: "Qatar",
  Kuwait: "Kuwait",
  Singapore: "Singapore, Malaysia, Indonesia",
  Tehran: "University of Tehran",
} as const
export type MethodId = keyof typeof METHODS

export const stateSchema = z.object({
  version: z.literal(2),
  days: z.record(dayKey, daySchema),
  /** Added to the logged missed count to give the qada balance. Can be negative. */
  qadaAdjust: z.object({
    fajr: z.number().int(),
    dhuhr: z.number().int(),
    asr: z.number().int(),
    maghrib: z.number().int(),
    isha: z.number().int(),
  }),
  pause: z.object({ reason: z.enum(["period", "illness", "travel"]), since: dayKey }).optional(),
  tasbih: z.object({ step: z.number().int().min(0).max(3), count: count, days: z.record(dayKey, count) }),
  settings: z.object({
    location: locationSchema.optional(),
    method: z.enum(Object.keys(METHODS) as [MethodId, ...MethodId[]]),
    madhab: z.enum(["standard", "hanafi"]),
    hijriOffset: z.number().int().min(-2).max(2),
    reminders: z.object({ on: z.boolean(), lead: z.number().int().min(0).max(60) }),
  }),
  /** Best streak carried over from the first version of the app. */
  legacyBest: count,
})
export type AppState = z.infer<typeof stateSchema>
export type DayRecord = z.infer<typeof daySchema>
export type AppLocation = z.infer<typeof locationSchema>

export function emptyState(): AppState {
  return {
    version: 2,
    days: {},
    qadaAdjust: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
    tasbih: { step: 0, count: 0, days: {} },
    settings: {
      method: "MuslimWorldLeague",
      madhab: "standard",
      hijriOffset: 0,
      reminders: { on: false, lead: 0 },
    },
    legacyBest: 0,
  }
}

// Calendar days are plain YYYY-MM-DD strings, so arithmetic never meets daylight saving.
export function addDays(key: string, n: number): string {
  const d = new Date(`${key}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function dayKeyIn(date: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)!.value
  return `${get("year")}-${get("month")}-${get("day")}`
}

export const wasPrayed = (s?: Status) => s === "ontime" || s === "late" || s === "prayed"

export function excuseFor(state: AppState, key: string, today: string): Excuse | undefined {
  const own = state.days[key]?.excuse
  if (own) return own === "none" ? undefined : own
  if (state.pause && key >= state.pause.since && key <= today) return state.pause.reason
  return undefined
}

export const isComplete = (day?: DayRecord) => !!day && PRAYERS.every((p) => wasPrayed(day.prayers[p]))
export const isOnTime = (day?: DayRecord) => !!day && PRAYERS.every((p) => day.prayers[p] === "ontime")

export interface StreakSummary {
  current: number
  /** Days in the current streak with all five prayed on time. */
  onTime: number
  best: number
}

export function streaks(state: AppState, today: string): StreakSummary {
  const keys = Object.keys(state.days).filter((k) => k <= today).sort()
  if (!keys.length) return { current: 0, onTime: 0, best: state.legacyBest }
  let run = 0
  let onTime = 0
  let best = state.legacyBest
  for (let key = keys[0]; key <= today; key = addDays(key, 1)) {
    const day = state.days[key]
    if (isComplete(day)) {
      run++
      if (isOnTime(day)) onTime++
      best = Math.max(best, run)
    } else if (excuseFor(state, key, today)) {
      continue
    } else if (key >= addDays(today, -1) && !PRAYERS.some((p) => day?.prayers[p] === "missed")) {
      continue // today is in progress, and yesterday can still be filled in (Isha runs past midnight)
    } else {
      run = 0
      onTime = 0
    }
  }
  return { current: run, onTime, best }
}

function loggedMissed(state: AppState, prayer: PrayerId): number {
  let n = 0
  for (const [key, day] of Object.entries(state.days)) {
    // Prayers left during menstruation are not made up.
    if (day.prayers[prayer] === "missed" && excuseFor(state, key, key) !== "period") n++
  }
  return n
}

export function qadaOwed(state: AppState, prayer: PrayerId): number {
  return Math.max(0, loggedMissed(state, prayer) + state.qadaAdjust[prayer])
}

/** Keeps corrected history from leaving a hidden credit that would swallow a later missed prayer. */
function settleQada(state: AppState): AppState {
  const qadaAdjust = { ...state.qadaAdjust }
  for (const p of PRAYERS) qadaAdjust[p] = Math.max(qadaAdjust[p], -loggedMissed(state, p))
  return { ...state, qadaAdjust }
}

export function changeQada(state: AppState, prayer: PrayerId, delta: number): AppState {
  if (qadaOwed(state, prayer) + delta < 0) return state
  return settleQada({ ...state, qadaAdjust: { ...state.qadaAdjust, [prayer]: state.qadaAdjust[prayer] + delta } })
}

function writeDay(state: AppState, key: string, change: Partial<DayRecord>): AppState {
  const day: DayRecord = { ...(state.days[key] ?? { prayers: {} }), ...change }
  const days = { ...state.days }
  if (!day.excuse && !day.fast && !PRAYERS.some((p) => day.prayers[p])) delete days[key]
  else days[key] = day
  return settleQada({ ...state, days })
}

export function setPrayer(state: AppState, key: string, prayer: PrayerId, status?: Status): AppState {
  const prayers = { ...state.days[key]?.prayers }
  if (status) prayers[prayer] = status
  else delete prayers[prayer]
  return writeDay(state, key, { prayers })
}

export function setExcuse(state: AppState, key: string, excuse: Excuse | undefined): AppState {
  const paused = state.pause && key >= state.pause.since
  return writeDay(state, key, { excuse: excuse ?? (paused ? "none" : undefined) })
}

export function setFast(state: AppState, key: string, fast?: "fasted" | "missed"): AppState {
  return writeDay(state, key, { fast })
}

export function startPause(state: AppState, reason: Excuse, today: string): AppState {
  const cleared = setExcuse({ ...state, pause: undefined }, today, undefined)
  return { ...cleared, pause: { reason, since: today } }
}

/** Writes the paused days into the record, so today counts normally again. */
export function endPause(state: AppState, today: string): AppState {
  if (!state.pause) return state
  const { reason, since } = state.pause
  let next: AppState = { ...state, pause: undefined }
  for (let key = since; key < today; key = addDays(key, 1)) {
    if (!state.days[key]?.excuse) next = setExcuse(next, key, reason)
  }
  return next
}

export interface PrayerInsight {
  prayer: PrayerId
  ontime: number
  late: number
  missed: number
  prayed: number
  logged: number
}

export function insights(state: AppState, today: string, span = 30): PrayerInsight[] {
  const from = addDays(today, -(span - 1))
  return PRAYERS.map((prayer) => {
    const row: PrayerInsight = { prayer, ontime: 0, late: 0, missed: 0, prayed: 0, logged: 0 }
    for (const [key, day] of Object.entries(state.days)) {
      const status = day.prayers[prayer]
      if (!status || key < from || key > today) continue
      if (status === "missed" && excuseFor(state, key, today) === "period") continue
      row[status]++
      row.logged++
    }
    return row
  })
}

export function totalPrayed(state: AppState): number {
  return Object.values(state.days).reduce((n, d) => n + PRAYERS.filter((p) => wasPrayed(d.prayers[p])).length, 0)
}

/** Reads what the first version of the app stored. Its keys are left in place. */
export function migrateLegacy(entries: [string, string][]): AppState {
  const state = emptyState()
  for (const [key, value] of entries) {
    if (key === "bestPerfectStreak") state.legacyBest = Math.max(0, Number.parseInt(value) || 0)
    if (!key.startsWith("prayers-")) continue
    const date = new Date(key.slice("prayers-".length))
    if (Number.isNaN(date.getTime())) continue
    try {
      const prayers: DayRecord["prayers"] = {}
      for (const item of JSON.parse(value) as { name?: string; completed?: boolean }[]) {
        const id = PRAYERS.find((p) => PRAYER_NAMES[p].en === item.name)
        if (id && item.completed) prayers[id] = "prayed"
      }
      if (Object.keys(prayers).length) state.days[dayKeyIn(date)] = { prayers }
    } catch {
      // An unreadable day should not block the others.
    }
  }
  return state
}
