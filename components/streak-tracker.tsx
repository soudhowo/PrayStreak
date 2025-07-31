"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Flame, Trophy, Target, Star, Crown } from "lucide-react"

interface StreakTrackerProps {
  currentStreak: number
  onStreakUpdate: (newStreak: number) => void
}

interface DayRecord {
  date: string
  completed: number
  total: number
  streakType: 'perfect' | 'good' | 'missed'
}

interface StreakData {
  perfectStreak: number
  goodStreak: number
  currentStreak: number
  bestPerfectStreak: number
  bestGoodStreak: number
}

export default function StreakTracker({ currentStreak, onStreakUpdate }: StreakTrackerProps) {
  const [weeklyData, setWeeklyData] = useState<DayRecord[]>([])
  const [streakData, setStreakData] = useState<StreakData>({
    perfectStreak: 0,
    goodStreak: 0,
    currentStreak: 0,
    bestPerfectStreak: 0,
    bestGoodStreak: 0
  })

  useEffect(() => {
    // Generate last 7 days data
    const last7Days: DayRecord[] = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateString = date.toDateString()

      // Check if prayers were completed on this day
      const savedPrayers = localStorage.getItem(`prayers-${dateString}`)
      let completed = 0
      let streakType: 'perfect' | 'good' | 'missed' = 'missed'

      if (savedPrayers) {
        const prayers = JSON.parse(savedPrayers)
        completed = prayers.filter((p: any) => p.completed).length
        
        if (completed === 5) {
          streakType = 'perfect'
        } else if (completed >= 3) {
          streakType = 'good'
        }
      }

      last7Days.push({
        date: dateString,
        completed,
        total: 5,
        streakType
      })
    }

    setWeeklyData(last7Days)

    // Calculate streaks
    calculateStreaks(last7Days)
  }, [currentStreak])

  const calculateStreaks = (days: DayRecord[]) => {
    let perfectStreak = 0
    let goodStreak = 0
    let currentStreak = 0

    // Calculate current streaks (starting from today and going backwards)
    for (let i = days.length - 1; i >= 0; i--) {
      const day = days[i]
      
      if (day.streakType === 'perfect') {
        perfectStreak++
        goodStreak++
        currentStreak++
      } else if (day.streakType === 'good') {
        goodStreak++
        currentStreak++
        perfectStreak = 0 // Reset perfect streak
      } else {
        // Missed day - reset all streaks
        break
      }
    }

    // Load best streaks from localStorage
    const savedBestPerfect = localStorage.getItem("bestPerfectStreak")
    const savedBestGood = localStorage.getItem("bestGoodStreak")
    
    const bestPerfectStreak = savedBestPerfect ? Math.max(Number.parseInt(savedBestPerfect), perfectStreak) : perfectStreak
    const bestGoodStreak = savedBestGood ? Math.max(Number.parseInt(savedBestGood), goodStreak) : goodStreak

    // Save new best streaks if they're higher
    if (perfectStreak > Number.parseInt(savedBestPerfect || "0")) {
      localStorage.setItem("bestPerfectStreak", perfectStreak.toString())
    }
    if (goodStreak > Number.parseInt(savedBestGood || "0")) {
      localStorage.setItem("bestGoodStreak", goodStreak.toString())
    }

    setStreakData({
      perfectStreak,
      goodStreak,
      currentStreak,
      bestPerfectStreak,
      bestGoodStreak
    })
  }

  const getDayName = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { weekday: "short" })
  }

  const getCompletionPercentage = (completed: number, total: number) => {
    return Math.round((completed / total) * 100)
  }

  const getStreakColor = (streakType: string, completed: number) => {
    if (streakType === 'perfect') return "bg-emerald-500"
    if (streakType === 'good') return "bg-yellow-500"
    if (completed > 0) return "bg-orange-400"
    return "bg-gray-200"
  }

  const getStreakMessage = () => {
    if (streakData.perfectStreak > 0) {
      return `Perfect streak: ${streakData.perfectStreak} days (5/5 prayers)`
    } else if (streakData.goodStreak > 0) {
      return `Good streak: ${streakData.goodStreak} days (3+ prayers)`
    } else {
      return "Start your prayer journey today!"
    }
  }

  const getMotivationMessage = () => {
    if (streakData.perfectStreak >= 7) {
      return "Mashallah! You're maintaining perfect prayers consistently!"
    } else if (streakData.goodStreak >= 7) {
      return "Great progress! Keep striving for all 5 prayers daily."
    } else if (streakData.goodStreak >= 3) {
      return "Good start! Try to pray all 5 prayers for a perfect streak."
    } else {
      return "Every prayer counts! Start with 3 prayers and build up to 5."
    }
  }

  const achievements = [
    { 
      name: "3 Day Good Streak", 
      icon: "⭐", 
      achieved: streakData.bestGoodStreak >= 3,
      description: "Prayed 3+ times for 3 days"
    },
    { 
      name: "7 Day Good Streak", 
      icon: "🔥", 
      achieved: streakData.bestGoodStreak >= 7,
      description: "Prayed 3+ times for 7 days"
    },
    { 
      name: "3 Day Perfect Streak", 
      icon: "👑", 
      achieved: streakData.bestPerfectStreak >= 3,
      description: "Prayed all 5 times for 3 days"
    },
    { 
      name: "7 Day Perfect Streak", 
      icon: "💎", 
      achieved: streakData.bestPerfectStreak >= 7,
      description: "Prayed all 5 times for 7 days"
    },
  ]

  return (
    <div className="space-y-6">
      {/* Streak Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Crown className="h-5 w-5" />
              Perfect Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{streakData.perfectStreak}</div>
            <p className="text-emerald-100">5/5 prayers daily</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Star className="h-5 w-5" />
              Good Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{streakData.goodStreak}</div>
            <p className="text-yellow-100">3+ prayers daily</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5" />
              This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {weeklyData.reduce((acc, day) => acc + (day.streakType === 'perfect' ? 1 : 0), 0)}/7
            </div>
            <p className="text-purple-100">perfect days</p>
          </CardContent>
        </Card>
      </div>

      {/* Best Streaks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="h-5 w-5" />
              Best Perfect Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{streakData.bestPerfectStreak}</div>
            <p className="text-emerald-100">personal record (5/5)</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Flame className="h-5 w-5" />
              Best Good Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{streakData.bestGoodStreak}</div>
            <p className="text-yellow-100">personal record (3+)</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Last 7 Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-2">
            {weeklyData.map((day, index) => {
              const percentage = getCompletionPercentage(day.completed, day.total)
              return (
                <div key={index} className="text-center">
                  <div className="text-sm font-medium text-gray-600 mb-2">{getDayName(day.date)}</div>
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold mx-auto ${getStreakColor(day.streakType, day.completed)}`}
                  >
                    {day.completed}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {day.streakType === 'perfect' ? 'Perfect' : 
                     day.streakType === 'good' ? 'Good' : 'Do Better'}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 text-center text-sm text-gray-600">
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded"></div>
                <span>Perfect (5/5)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span>Good (3-4/5)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-200 rounded"></div>
                <span>Do Better (0-2/5)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements.map((achievement, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg text-center transition-all ${
                  achievement.achieved
                    ? "bg-emerald-100 border-2 border-emerald-300"
                    : "bg-gray-100 border-2 border-gray-200 opacity-50"
                }`}
              >
                <div className="text-2xl mb-2">{achievement.icon}</div>
                <div className="font-medium text-sm">{achievement.name}</div>
                <div className="text-xs text-gray-500 mt-1">{achievement.description}</div>
                {achievement.achieved && (
                  <Badge className="mt-2" variant="default">
                    Unlocked!
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Status */}
      <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-2">{getStreakMessage()}</h3>
            <p className="text-blue-100">{getMotivationMessage()}</p>
          </div>
        </CardContent>
      </Card>

      {/* Motivation */}
      <Card className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-2">
              {streakData.perfectStreak === 0 && streakData.goodStreak === 0
                ? "Start Your Journey Today!"
                : streakData.perfectStreak > 0
                  ? "Mashallah! Perfect Prayer Streak!"
                  : "Keep Going! Good Prayer Streak!"}
            </h3>
            <p className="text-emerald-100">
              "And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His
              purpose." - Quran 65:3
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
