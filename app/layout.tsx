import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'

export const metadata: Metadata = {
  title: 'PrayStreak',
  description: 'Track your prayer streak and stay connected with your faith',
  generator: 'Next.js',
  icons: {
    icon: [
      { url: '/mosque-icon.svg?v=3', type: 'image/svg+xml' },
      { url: '/mosque-favicon.png?v=3', type: 'image/png' }
    ],
    apple: '/mosque-icon.svg?v=3',
    shortcut: '/mosque-icon.svg?v=3'
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/mosque-icon.svg?v=3" type="image/svg+xml" />
        <link rel="shortcut icon" href="/mosque-icon.svg?v=3" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/mosque-icon.svg?v=3" />
        <meta name="theme-color" content="#10B981" />
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
