import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PolarCircleResolution,
  PrayerTimes,
  Qibla,
} from "adhan"
import { addDays, dayKeyIn, PRAYERS, type AppState, type PrayerId } from "./records"

export type DayTimes = Record<PrayerId, Date> & { sunrise: Date }
type Settings = AppState["settings"]

export interface HijriDate {
  day: number
  month: number
  year: number
  label: string
}

const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah",
  "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah",
]
const hijriFormat = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC",
  day: "numeric",
  month: "numeric",
  year: "numeric",
})

export function hijri(key: string, offset = 0): HijriDate {
  const parts = hijriFormat.formatToParts(new Date(`${addDays(key, offset)}T12:00:00Z`))
  const get = (type: string) => Number.parseInt(parts.find((p) => p.type === type)?.value ?? "0")
  const [day, month, year] = [get("day"), get("month"), get("year")]
  return { day, month, year, label: `${day} ${HIJRI_MONTHS[month - 1]} ${year}` }
}

export function timesFor(key: string, settings: Settings): DayTimes | null {
  if (!settings.location) return null
  const [y, m, d] = key.split("-").map(Number)
  const coordinates = new Coordinates(settings.location.lat, settings.location.lng)
  const params = CalculationMethod[settings.method]()
  params.madhab = settings.madhab === "hanafi" ? Madhab.Hanafi : Madhab.Shafi
  params.highLatitudeRule = HighLatitudeRule.recommended(coordinates)
  params.polarCircleResolution = PolarCircleResolution.AqrabYaum
  // Umm al-Qura sets Isha two hours after Maghrib in Ramadan instead of ninety minutes.
  if (settings.method === "UmmAlQura" && hijri(key, settings.hijriOffset).month === 9) params.adjustments.isha += 30
  const t = new PrayerTimes(coordinates, new Date(y, m - 1, d, 12), params)
  const times = { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha }
  return Object.values(times).some((v) => Number.isNaN(v.getTime())) ? null : times
}

export function nextPrayer(now: Date, today: string, settings: Settings): { prayer: PrayerId; at: Date } | null {
  for (const key of [today, addDays(today, 1)]) {
    const times = timesFor(key, settings)
    if (!times) return null
    const prayer = PRAYERS.find((p) => times[p] > now)
    if (prayer) return { prayer, at: times[prayer] }
  }
  return null
}

/** When a prayer's own time runs out. */
export function windowEnd(prayer: PrayerId, times: DayTimes, nextFajr: Date): Date {
  return { fajr: times.sunrise, dhuhr: times.asr, asr: times.maghrib, maghrib: times.isha, isha: nextFajr }[prayer]
}

export const todayFor = (now: Date, settings: Settings) => dayKeyIn(now, settings.location?.timeZone)

export function clock(date: Date, settings: Settings): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone: settings.location?.timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

export function countdown(from: Date, to: Date): string {
  const minutes = Math.max(0, Math.ceil((to.getTime() - from.getTime()) / 60_000))
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}h ${m}m` : `${m}m`
}

export const qiblaBearing = (lat: number, lng: number) => Qibla(new Coordinates(lat, lng))

export function compassPoint(bearing: number): string {
  const points = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"]
  return points[Math.round(bearing / 45) % 8]
}
