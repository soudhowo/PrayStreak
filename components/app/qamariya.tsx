import type { DayRecord, Excuse, Status } from "@/lib/records"
import { PRAYERS } from "@/lib/records"
import { cn } from "@/lib/utils"

const GLASS = ["green", "saffron", "cobalt", "ruby", "green"].map((c) => `var(--glass-${c})`)
const round = (n: number) => Math.round(n * 100) / 100

function pane(i: number, outer: number) {
  const point = (r: number, a: number) => `${round(30 + r * Math.cos(a))} ${round(31 - r * Math.sin(a))}`
  const a = Math.PI * (1 - i / 5)
  const b = Math.PI * (1 - (i + 1) / 5)
  return `M${point(10, a)}L${point(outer, a)}A${outer} ${outer} 0 0 1 ${point(outer, b)}L${point(10, b)}A10 10 0 0 0 ${point(10, a)}Z`
}

interface QamariyaProps {
  panes: (Status | undefined)[]
  excused?: boolean
  className?: string
}

/**
 * The stained-glass half-moon window of a Sana'a house. Each pane is a prayer:
 * lit when prayed, lit halfway when late, dark when missed, empty when not logged.
 * Decorative here; callers provide the same information as text.
 */
export function Qamariya({ panes, excused, className }: QamariyaProps) {
  const allPrayed = panes.every((s) => s && s !== "missed")
  return (
    <svg viewBox="0 0 60 36" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M1 35.5V31A29 29 0 0 1 59 31V35.5Z" fill="var(--plaster)" />
      <path d="M4.5 31A25.5 25.5 0 0 1 55.5 31Z" fill="var(--window-back, var(--brick-deep))" />
      {panes.map((status, i) => (
        <path
          key={i}
          d={pane(i, status === "late" ? 17 : 25)}
          className="pane"
          style={{
            ["--i" as string]: i,
            fill: !status ? "transparent" : status === "missed" ? "var(--glass-dark)" : GLASS[i],
          }}
        />
      ))}
      {panes.map((_, i) => (
        <path key={i} d={pane(i, 25)} fill="none" stroke="var(--plaster)" strokeWidth="1.8" />
      ))}
      <path
        d="M20 31A10 10 0 0 1 40 31Z"
        className="pane"
        style={{ ["--i" as string]: 5, fill: allPrayed ? "var(--glass-saffron)" : "transparent" }}
      />
      {excused && <path d="M12 26L48 26M16 19L44 19M23 12L37 12" stroke="var(--plaster)" strokeWidth="3" />}
    </svg>
  )
}

export const PrayerWindow = ({ status, className }: { status?: Status; className?: string }) => (
  <Qamariya panes={PRAYERS.map(() => status)} className={className} />
)

export const DayWindow = ({ day, excuse, className }: { day?: DayRecord; excuse?: Excuse; className?: string }) => (
  <Qamariya panes={PRAYERS.map((p) => day?.prayers[p])} excused={!!excuse} className={className} />
)
