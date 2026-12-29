"use client"

import { LocateFixed } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CITIES, nearestCity } from "@/lib/cities"
import type { AppLocation, MethodId } from "@/lib/records"
import { update } from "@/lib/store"

const COUNTRIES = [...new Set(CITIES.map((c) => c.country))]

function save(location: AppLocation, method: MethodId) {
  update((s) => ({ ...s, settings: { ...s.settings, location, method } }))
}

export function LocationForm({ current }: { current?: AppLocation }) {
  const [status, setStatus] = useState<"idle" | "finding" | "denied" | "failed">("idle")

  const locate = () => {
    if (!("geolocation" in navigator)) return setStatus("failed")
    setStatus("finding")
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { city, km } = nearestCity(coords.latitude, coords.longitude)
        save(
          {
            label: km < 60 ? `Near ${city.id}` : "Your location",
            lat: coords.latitude,
            lng: coords.longitude,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          km < 1500 ? city.method : "MuslimWorldLeague",
        )
        setStatus("idle")
      },
      (error) => setStatus(error.code === error.PERMISSION_DENIED ? "denied" : "failed"),
      { timeout: 15_000, maximumAge: 600_000 },
    )
  }

  return (
    <div className="grid max-w-xl gap-4">
      <Button onClick={locate} disabled={status === "finding"} className="justify-self-start">
        <LocateFixed aria-hidden="true" />
        {status === "finding" ? "Finding you" : "Use my location"}
      </Button>
      <div role="status" className="text-destructive empty:hidden">
        {status === "denied" && "Location access is blocked for this site. Choose a city instead."}
        {status === "failed" && "Your location couldn't be found. Try again, or choose a city."}
      </div>
      <label className="grid gap-1.5">
        <span className="font-semibold">Or choose the nearest city</span>
        <select
          className="field"
          value={current?.cityId ?? ""}
          onChange={(e) => {
            const city = CITIES.find((c) => c.id === e.target.value)
            if (!city) return
            save({ label: city.id, lat: city.lat, lng: city.lng, timeZone: city.timeZone, cityId: city.id }, city.method)
            setStatus("idle")
          }}
        >
          <option value="" disabled>
            Select a city
          </option>
          {COUNTRIES.map((country) => (
            <optgroup key={country} label={country}>
              {CITIES.filter((c) => c.country === country).map((c) => (
                <option key={c.id}>{c.id}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="text-muted-foreground">Your location stays on this device.</p>
    </div>
  )
}
