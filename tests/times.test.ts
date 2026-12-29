import { expect, it } from "vitest"
import { CITIES, nearestCity } from "../lib/cities"
import { emptyState, PRAYERS } from "../lib/records"
import { countdown, hijri, nextPrayer, qiblaBearing, timesFor, todayFor, windowEnd } from "../lib/times"

const at = (id: string) => {
  const c = CITIES.find((x) => x.id === id)!
  return { ...emptyState().settings, method: c.method, location: { label: c.id, ...c } }
}

it("gives every city ordered times all year, and an accepted time zone", () => {
  for (const c of CITIES)
    for (const key of ["2026-03-20", "2026-06-21", "2026-12-21"]) {
      const t = timesFor(key, at(c.id))!
      const order = [t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].map(Number)
      expect(order, `${c.id} ${key}`).toEqual([...order].sort((a, b) => a - b))
      expect(todayFor(t.dhuhr, at(c.id)), c.id).toBe(key)
    }
})

it("adds the Umm al-Qura Ramadan half hour to Isha", () => {
  const gap = (key: string) => {
    const t = timesFor(key, at("Makkah"))!
    return Math.round((+t.isha - +t.maghrib) / 60000)
  }
  expect(hijri("2026-03-01").month).toBe(9)
  expect(gap("2026-03-01")).toBe(120)
  expect(gap("2026-05-01")).toBe(90)
})

it("rolls over to tomorrow's Fajr after Isha", () => {
  const s = at("Dhaka")
  const isha = timesFor("2026-03-20", s)!.isha
  const next = nextPrayer(new Date(+isha + 60_000), "2026-03-20", s)!
  expect(next.prayer).toBe("fajr")
  expect(+next.at).toBe(+timesFor("2026-03-21", s)!.fajr)
  expect(windowEnd("isha", timesFor("2026-03-20", s)!, next.at)).toBe(next.at)
})

it("later Asr for Hanafi", () => {
  const s = at("Lahore")
  expect(+timesFor("2026-03-20", { ...s, madhab: "hanafi" })!.asr).toBeGreaterThan(+timesFor("2026-03-20", s)!.asr)
})

it("points to the Kaaba", () => {
  expect(qiblaBearing(51.51, -0.13)).toBeCloseTo(119, 0)
  expect(qiblaBearing(40.71, -74.01)).toBeCloseTo(58.5, 0)
})

it("finds nearby cities and formats waits", () => {
  expect(nearestCity(23.7, 90.4).city.id).toBe("Dhaka")
  expect(countdown(new Date(0), new Date(72 * 60_000))).toBe("1h 12m")
  expect(PRAYERS).toHaveLength(5)
})
