import type { ReactNode } from "react"

export function Screen({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children: ReactNode }) {
  return (
    <>
      <header className="on-brick">
        <div className="mx-auto max-w-5xl px-5 pt-3 pb-7 lg:px-10 lg:pt-10">
          <h1 className="text-3xl lg:text-4xl">{title}</h1>
          {lead}
        </div>
        <div className="frieze" />
      </header>
      <div className="mx-auto max-w-5xl px-5 py-6 lg:px-10 lg:py-8">{children}</div>
    </>
  )
}

export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h2 className="mb-3 text-xl">{title}</h2>
      {children}
    </section>
  )
}
