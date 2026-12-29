"use client"

import { useEffect } from "react"
import { PRAYER_NAMES, PRAYERS, wasPrayed, type AppState } from "@/lib/records"
import { clock, timesFor } from "@/lib/times"

const SENT_KEY = "praystreak:last-reminder"
const GRACE = 5 * 60_000 // background tabs can wake late

export function useReminders(state: AppState | null, today: string, now: Date) {
  useEffect(() => {
    if (!state?.settings.reminders.on || !("Notification" in window) || Notification.permission !== "granted") return
    const times = timesFor(today, state.settings)
    if (!times) return
    const { lead } = state.settings.reminders
    const due = PRAYERS.find((p) => {
      const at = times[p].getTime() - lead * 60_000
      return now.getTime() >= at && now.getTime() < at + GRACE
    })
    if (!due || wasPrayed(state.days[today]?.prayers[due])) return
    const id = `${today}-${due}`
    if (localStorage.getItem(SENT_KEY) === id) return
    localStorage.setItem(SENT_KEY, id)

    const title = lead ? `${PRAYER_NAMES[due].en} in ${lead} minutes` : `Time for ${PRAYER_NAMES[due].en}`
    const options = { body: clock(times[due], state.settings), icon: "/icon-192.png", tag: id }
    navigator.serviceWorker
      ?.getRegistration()
      .then((r) => (r ? r.showNotification(title, options) : void new Notification(title, options)))
      .catch(() => {})
  }, [state, today, now])
}
