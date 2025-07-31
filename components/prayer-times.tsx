"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, MapPin } from "lucide-react"

interface PrayerTime {
  name: string
  time: string
  completed: boolean
  arabic: string
}

interface PrayerTimesProps {
  onPrayerCompleted: (prayerName: string) => void
}

export default function PrayerTimes({ onPrayerCompleted }: PrayerTimesProps) {
  const [prayers, setPrayers] = useState<PrayerTime[]>([
    { name: "Fajr", time: "05:30", completed: false, arabic: "الفجر" },
    { name: "Dhuhr", time: "12:45", completed: false, arabic: "الظهر" },
    { name: "Asr", time: "16:20", completed: false, arabic: "العصر" },
    { name: "Maghrib", time: "18:45", completed: false, arabic: "المغرب" },
    { name: "Isha", time: "20:15", completed: false, arabic: "العشاء" },
  ])

  const [currentTime, setCurrentTime] = useState(new Date())
  const [location, setLocation] = useState("Your Location")

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    // Load today's prayer completion status
    const today = new Date().toDateString()
    const savedPrayers = localStorage.getItem(`prayers-${today}`)
    if (savedPrayers) {
      setPrayers(JSON.parse(savedPrayers))
    }

    return () => clearInterval(timer)
  }, [])

  const markPrayerCompleted = (index: number) => {
    const updatedPrayers = prayers.map((prayer, i) => (i === index ? { ...prayer, completed: true } : prayer))
    setPrayers(updatedPrayers)

    // Save to localStorage
    const today = new Date().toDateString()
    localStorage.setItem(`prayers-${today}`, JSON.stringify(updatedPrayers))

    onPrayerCompleted(prayers[index].name)
  }

  const getNextPrayer = () => {
    const now = currentTime.getHours() * 60 + currentTime.getMinutes()

    for (const prayer of prayers) {
      const [hours, minutes] = prayer.time.split(":").map(Number)
      const prayerTime = hours * 60 + minutes

      if (prayerTime > now && !prayer.completed) {
        return prayer
      }
    }

    return prayers[0] // Next day's Fajr
  }

  const nextPrayer = getNextPrayer()
  const completedToday = prayers.filter((p) => p.completed).length

  return (
    <div className="space-y-6">
      {/* Current Time and Location */}
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">
                {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
              <div className="flex items-center gap-2 text-emerald-100">
                <MapPin className="h-4 w-4" />
                {location}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Next Prayer</div>
              <div className="text-2xl font-bold">{nextPrayer.name}</div>
              <div className="text-emerald-100">{nextPrayer.time}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily Progress */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center justify-between dark:text-gray-100">
            <span>Today's Progress</span>
            <Badge variant={completedToday === 5 ? "default" : "secondary"}>{completedToday}/5 Prayers</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${(completedToday / 5) * 100}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 text-center">
            {completedToday === 5
              ? "Alhamdulillah! All prayers completed today 🤲"
              : `${5 - completedToday} prayers remaining`}
          </p>
        </CardContent>
      </Card>

      {/* Prayer Times List */}
      <div className="grid gap-4">
        {prayers.map((prayer, index) => (
          <Card
            key={prayer.name}
            className={`transition-all duration-200 dark:bg-gray-800 dark:border-gray-700 ${
              prayer.completed ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-700" : "hover:shadow-md"
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-emerald-800 dark:text-emerald-200">{prayer.arabic}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{prayer.name}</div>
                  </div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">{prayer.time}</div>
                </div>

                <div className="flex items-center gap-3">
                  {prayer.completed ? (
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle className="h-6 w-6" />
                      <span className="font-medium">Completed</span>
                    </div>
                  ) : (
                    <Button
                      onClick={() => markPrayerCompleted(index)}
                      variant="outline"
                      className="flex items-center gap-2 dark:border-gray-600 dark:text-gray-200"
                    >
                      <Circle className="h-4 w-4" />
                      Mark as Prayed
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
