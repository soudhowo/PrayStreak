"use client"

import { useSyncExternalStore } from "react"
import { emptyState, migrateLegacy, stateSchema, type AppState } from "./records"

const KEY = "praystreak:v2"
const UNREADABLE_KEY = "praystreak:unreadable"

interface Snapshot {
  state: AppState
  /** True when the browser refused the last save. */
  saveFailed: boolean
}

let snapshot: Snapshot | null = null
const listeners = new Set<() => void>()

function read(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      try {
        return stateSchema.parse(JSON.parse(raw))
      } catch {
        localStorage.setItem(UNREADABLE_KEY, raw) // keep a copy, the next save replaces the original
        return emptyState()
      }
    }
    return migrateLegacy(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k) ?? ""]))
  } catch {
    return emptyState()
  }
}

function getSnapshot(): Snapshot {
  snapshot ??= { state: read(), saveFailed: false }
  return snapshot
}

function subscribe(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return
    snapshot = null
    listener()
  }
  listeners.add(listener)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function update(change: (state: AppState) => AppState) {
  const state = change(getSnapshot().state)
  let saveFailed = false
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    saveFailed = true
  }
  snapshot = { state, saveFailed }
  listeners.forEach((l) => l())
}

/** Null while the server-rendered page is taking over in the browser. */
export function useStore(): Snapshot | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}
