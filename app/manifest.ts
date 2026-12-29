import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PrayStreak",
    short_name: "PrayStreak",
    description: "Prayer times, a daily prayer log and a record you can keep.",
    start_url: "/",
    display: "standalone",
    background_color: "#7d3b25",
    theme_color: "#7d3b25",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }
}
