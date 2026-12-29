// Keeps the app shell available offline. API calls are never cached.
const CACHE = "praystreak-v1"

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const page = await fetch("/", { cache: "reload" })
      const html = await page.clone().text()
      await cache.put("/", page)
      const assets = new Set(html.match(/\/_next\/static\/[^"'\\\s?]+/g) ?? [])
      for (const path of [...assets].filter((p) => p.endsWith(".css"))) {
        const css = await (await fetch(path)).text()
        for (const m of css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g))
          assets.add(new URL(m[1], new URL(path, location.origin)).pathname)
      }
      await cache.addAll([...assets, "/icon.svg", "/icon-192.png"])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && url.pathname === "/") {
            const copy = response.clone()
            event.waitUntil(caches.open(CACHE).then((c) => c.put("/", copy)))
          }
          return response
        })
        .catch(async () => (await caches.match("/")) ?? Response.error()),
    )
    return
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icon")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ??
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone()
              event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)))
            }
            return response
          }),
      ),
    )
  }
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) =>
      windows.length ? windows[0].focus() : self.clients.openWindow("/"),
    ),
  )
})
