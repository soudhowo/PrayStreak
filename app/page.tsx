"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Clock, Flame, MessageCircle, CheckCircle, Sun, Moon } from "lucide-react"
import { useTheme } from "next-themes"
import PrayerTimes from "@/components/prayer-times"
import StreakTracker from "@/components/streak-tracker"
import QuranChatbot from "@/components/quran-chatbot"

export default function Home() {
  const [currentStreak, setCurrentStreak] = useState(0)
  const [totalPrayers, setTotalPrayers] = useState(0)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    // Load streak data from localStorage
    const savedStreak = localStorage.getItem("prayerStreak")
    const savedTotal = localStorage.getItem("totalPrayers")

    if (savedStreak) setCurrentStreak(Number.parseInt(savedStreak))
    if (savedTotal) setTotalPrayers(Number.parseInt(savedTotal))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <div className="absolute top-0 right-0">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-full"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
          <h1 className="text-4xl font-bold text-emerald-800 dark:text-emerald-200 mb-2">Islamic Prayer Companion</h1>
          <p className="text-emerald-600 dark:text-emerald-300 text-lg">Stay consistent with your prayers and seek guidance from the Quran</p>
        </div>

        {/* Streak Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white dark:from-emerald-600 dark:to-teal-600">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Flame className="h-5 w-5" />
                Current Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{currentStreak}</div>
              <p className="text-emerald-100">consecutive days</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white dark:from-blue-600 dark:to-indigo-600">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CheckCircle className="h-5 w-5" />
                Total Prayers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalPrayers}</div>
              <p className="text-blue-100">prayers completed</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white dark:from-purple-600 dark:to-pink-600">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5" />
                Today's Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{Math.floor(((totalPrayers % 5) / 5) * 100)}%</div>
              <p className="text-purple-100">daily completion</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="prayers" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-white dark:bg-gray-800">
            <TabsTrigger value="prayers" className="flex items-center gap-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white dark:data-[state=active]:bg-emerald-600">
              <Clock className="h-4 w-4" />
              Prayer Times
            </TabsTrigger>
            <TabsTrigger value="streaks" className="flex items-center gap-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white dark:data-[state=active]:bg-emerald-600">
              <Flame className="h-4 w-4" />
              Streak Tracker
            </TabsTrigger>
            <TabsTrigger value="chatbot" className="flex items-center gap-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white dark:data-[state=active]:bg-emerald-600">
              <MessageCircle className="h-4 w-4" />
              Quran Guidance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prayers">
            <PrayerTimes
              onPrayerCompleted={(prayerName) => {
                setTotalPrayers((prev) => {
                  const newTotal = prev + 1
                  localStorage.setItem("totalPrayers", newTotal.toString())
                  return newTotal
                })
              }}
            />
          </TabsContent>

          <TabsContent value="streaks">
            <StreakTracker
              currentStreak={currentStreak}
              onStreakUpdate={(newStreak) => {
                setCurrentStreak(newStreak)
                localStorage.setItem("prayerStreak", newStreak.toString())
              }}
            />
          </TabsContent>

          <TabsContent value="chatbot">
            <QuranChatbot />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
