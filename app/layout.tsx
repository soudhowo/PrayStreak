import type { Metadata, Viewport } from "next"
import "@fontsource/el-messiri/latin-400.css"
import "@fontsource/el-messiri/latin-600.css"
import "@fontsource/el-messiri/latin-700.css"
import "@fontsource/el-messiri/arabic-400.css"
import "@fontsource/el-messiri/arabic-600.css"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "PrayStreak",
  description: "Prayer times, a daily prayer log and a record you can keep.",
  icons: { icon: "/icon.svg", apple: "/icon-180.png" },
  appleWebApp: { capable: true, title: "PrayStreak", statusBarStyle: "black-translucent" },
}

export const viewport: Viewport = {
  themeColor: "#7d3b25",
  viewportFit: "cover",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
