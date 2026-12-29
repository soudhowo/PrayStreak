import { describe, expect, it } from "vitest"
import * as r from "../lib/records"

const TODAY = "2026-03-20"
const fill = (s: r.AppState, key: string, status: r.Status = "ontime") =>
  r.PRAYERS.reduce((acc, p) => r.setPrayer(acc, key, p, status), s)

describe("streaks", () => {
  it("counts on-time and late days, and leaves an unfinished today alone", () => {
    let s = fill(r.emptyState(), "2026-03-18")
    s = r.setPrayer(fill(s, "2026-03-19"), "2026-03-19", "asr", "late")
    s = r.setPrayer(s, TODAY, "fajr", "ontime")
    expect(r.streaks(s, TODAY)).toEqual({ current: 2, onTime: 1, best: 2 })
    expect(r.streaks(fill(s, TODAY), TODAY).current).toBe(3)
  })
  it("holds while yesterday is only unlogged", () => {
    const s = r.setPrayer(fill(r.emptyState(), "2026-03-18"), "2026-03-19", "fajr", "ontime")
    expect(r.streaks(s, TODAY).current).toBe(1)
    expect(r.streaks(r.setPrayer(s, "2026-03-19", "isha", "missed"), TODAY).current).toBe(0)
  })
  it("ends on a missed prayer or an older unlogged day", () => {
    const s = fill(r.emptyState(), "2026-03-17")
    expect(r.streaks(s, TODAY)).toMatchObject({ current: 0, best: 1 })
    const y = fill(r.emptyState(), "2026-03-19")
    expect(r.streaks(r.setPrayer(y, TODAY, "fajr", "missed"), TODAY).current).toBe(0)
  })
  it("steps over excused days", () => {
    let s = fill(fill(r.emptyState(), "2026-03-16"), "2026-03-19")
    s = r.setExcuse(r.setExcuse(s, "2026-03-17", "illness"), "2026-03-18", "period")
    expect(r.streaks(s, TODAY).current).toBe(2)
  })
  it("keeps the streak through a pause and after it ends", () => {
    let s = r.startPause(fill(r.emptyState(), "2026-03-16"), "period", "2026-03-17")
    expect(r.streaks(s, TODAY).current).toBe(1)
    s = r.endPause(s, TODAY)
    expect(s.pause).toBeUndefined()
    expect(r.excuseFor(s, "2026-03-19", TODAY)).toBe("period")
    expect(r.excuseFor(s, TODAY, TODAY)).toBeUndefined()
    expect(r.streaks(s, TODAY).current).toBe(1)
  })
  it("lets one day opt out of a pause", () => {
    const s = r.setExcuse(r.startPause(r.emptyState(), "travel", "2026-03-17"), "2026-03-18", undefined)
    expect(r.excuseFor(s, "2026-03-18", TODAY)).toBeUndefined()
    expect(r.excuseFor(s, "2026-03-19", TODAY)).toBe("travel")
  })
})

describe("qada", () => {
  it("follows missed prayers and made-up prayers", () => {
    let s = r.setPrayer(r.emptyState(), "2026-03-18", "fajr", "missed")
    s = r.changeQada(r.setPrayer(s, "2026-03-19", "fajr", "missed"), "fajr", -1)
    expect(r.qadaOwed(s, "fajr")).toBe(1)
  })
  it("never goes below zero or hides a later miss after a correction", () => {
    let s = r.changeQada(r.setPrayer(r.emptyState(), "2026-03-18", "fajr", "missed"), "fajr", -1)
    s = r.setPrayer(s, "2026-03-18", "fajr", "late")
    expect(r.changeQada(s, "fajr", -1)).toBe(s)
    expect(r.qadaOwed(r.setPrayer(s, "2026-03-19", "fajr", "missed"), "fajr")).toBe(1)
  })
  it("leaves out prayers missed during a period, logged or paused, but keeps travel", () => {
    const missed = r.setPrayer(r.emptyState(), "2026-03-18", "asr", "missed")
    expect(r.qadaOwed(r.setExcuse(missed, "2026-03-18", "period"), "asr")).toBe(0)
    expect(r.qadaOwed(r.setExcuse(missed, "2026-03-18", "travel"), "asr")).toBe(1)
    const paused = r.startPause(r.emptyState(), "period", "2026-03-18")
    expect(r.qadaOwed(r.setPrayer(paused, "2026-03-19", "asr", "missed"), "asr")).toBe(0)
  })
})

it("moves first-version data over without inventing timing", () => {
  const five = r.PRAYERS.map((p) => ({ name: r.PRAYER_NAMES[p].en, completed: true }))
  const s = r.migrateLegacy([
    ["prayers-Thu Mar 19 2026", JSON.stringify(five)],
    ["prayers-Wed Mar 18 2026", "{broken"],
    ["bestPerfectStreak", "9"],
    ["theme", "dark"],
  ])
  expect(Object.keys(s.days)).toEqual(["2026-03-19"])
  expect(s.days["2026-03-19"].prayers.fajr).toBe("prayed")
  expect(r.streaks(s, TODAY)).toEqual({ current: 1, onTime: 0, best: 9 })
  expect(r.stateSchema.safeParse(s).success).toBe(true)
})

it("clearing a day's last entry removes the day", () => {
  const s = r.setPrayer(r.setPrayer(r.emptyState(), TODAY, "fajr", "late"), TODAY, "fajr", undefined)
  expect(s.days).toEqual({})
})

it("rejects backups with bad values", () => {
  const bad = r.emptyState()
  expect(r.stateSchema.safeParse({ ...bad, days: { yesterday: { prayers: {} } } }).success).toBe(false)
  expect(
    r.stateSchema.safeParse({
      ...bad,
      settings: { ...bad.settings, location: { label: "x", lat: 1, lng: 1, timeZone: "Mars/Base" } },
    }).success,
  ).toBe(false)
})
