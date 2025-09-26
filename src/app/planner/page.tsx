'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, Zap, Clock, Sparkles, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { format, startOfWeek, endOfWeek, addDays, addWeeks, subWeeks, isSameDay } from 'date-fns'

interface PlanTask {
  id: string
  scheduledDate: string
  scheduledStart: string
  duration: number
  reasoning?: string
  task: {
    id: string
    title: string
    description?: string
    energy: string
    priority: number
    urgency: number
    impact: number
    effort: number
  }
}

interface Plan {
  id: string
  name: string
  startDate: string
  endDate: string
  deepWorkCapacity: number
  shallowWorkCapacity: number
  tasks: PlanTask[]
}

export default function PlannerPage() {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(false)
  const [autoPlanning, setAutoPlanning] = useState(false)
  const [deepWorkCapacity, setDeepWorkCapacity] = useState(240) // 4 hours in minutes
  const [shallowWorkCapacity, setShallowWorkCapacity] = useState(240) // 4 hours in minutes

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 }) // Sunday
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  useEffect(() => {
    loadPlan()
  }, [currentWeek])

  const loadPlan = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        date: currentWeek.toISOString(),
      })

      const response = await fetch(`/api/plan?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPlan(data)
        if (data) {
          setDeepWorkCapacity(data.deepWorkCapacity)
          setShallowWorkCapacity(data.shallowWorkCapacity)
        }
      }
    } catch (error) {
      console.error('Error loading plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const createAutoPlan = async () => {
    setAutoPlanning(true)
    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: currentWeek.toISOString(),
          deepWorkCapacity,
          shallowWorkCapacity,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setPlan(data)
      }
    } catch (error) {
      console.error('Error creating plan:', error)
    } finally {
      setAutoPlanning(false)
    }
  }

  const getTasksForDay = (date: Date) => {
    if (!plan) return []
    return plan.tasks.filter(planTask =>
      isSameDay(new Date(planTask.scheduledDate), date)
    ).sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime())
  }

  const getEnergyIcon = (energy: string) => {
    switch (energy) {
      case 'DEEP':
        return <Zap className="h-4 w-4 text-blue-600" />
      case 'SHALLOW':
        return <Clock className="h-4 w-4 text-green-600" />
      case 'CREATIVE':
        return <Zap className="h-4 w-4 text-purple-600" />
      case 'ADMINISTRATIVE':
        return <Clock className="h-4 w-4 text-gray-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getEnergyColor = (energy: string) => {
    switch (energy) {
      case 'DEEP':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'SHALLOW':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'CREATIVE':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'ADMINISTRATIVE':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatTime = (timeString: string) => {
    return format(new Date(timeString), 'h:mm a')
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`
  }

  const isWeekend = (date: Date) => {
    const day = date.getDay()
    return day === 0 || day === 6 // Sunday or Saturday
  }

  const getTotalPlannedTime = () => {
    if (!plan) return { deep: 0, shallow: 0 }

    return plan.tasks.reduce((acc, planTask) => {
      if (planTask.task.energy === 'DEEP' || planTask.task.energy === 'CREATIVE') {
        acc.deep += planTask.duration
      } else {
        acc.shallow += planTask.duration
      }
      return acc
    }, { deep: 0, shallow: 0 })
  }

  const plannedTime = getTotalPlannedTime()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Weekly Planner</h1>
              <p className="text-gray-600 mt-2">
                Auto-plan your tasks into capacity blocks and protect your deep work time.
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => loadPlan()}
                disabled={loading}
                className="inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={createAutoPlan}
                disabled={autoPlanning}
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                <Sparkles className={`h-4 w-4 mr-2 ${autoPlanning ? 'animate-spin' : ''}`} />
                {autoPlanning ? 'Planning...' : 'Auto-Plan Week'}
              </button>
            </div>
          </div>
        </header>

        <div className="mb-6 bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-gray-600" />
                <h2 className="text-xl font-semibold">
                  {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
                </h2>
              </div>
              <button
                onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <button
              onClick={() => setCurrentWeek(new Date())}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Today
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deep Work Capacity (minutes/day)
              </label>
              <input
                type="number"
                value={deepWorkCapacity}
                onChange={(e) => setDeepWorkCapacity(parseInt(e.target.value) || 240)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                min="0"
                max="480"
                step="30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shallow Work Capacity (minutes/day)
              </label>
              <input
                type="number"
                value={shallowWorkCapacity}
                onChange={(e) => setShallowWorkCapacity(parseInt(e.target.value) || 240)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                min="0"
                max="480"
                step="30"
              />
            </div>
          </div>

          {plan && (
            <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-6">
                <div>
                  <span className="font-medium">{plan.tasks.length}</span> tasks planned
                </div>
                <div>
                  Deep work: <span className="font-medium">{formatDuration(plannedTime.deep)}</span>
                </div>
                <div>
                  Shallow work: <span className="font-medium">{formatDuration(plannedTime.shallow)}</span>
                </div>
              </div>
              <div className="text-gray-500">
                Plan: {plan.name}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day, index) => {
            const tasksForDay = getTasksForDay(day)
            const isToday = isSameDay(day, new Date())
            const isWeekendDay = isWeekend(day)

            return (
              <div
                key={index}
                className={`bg-white rounded-lg border transition-all ${
                  isToday
                    ? 'border-primary-300 ring-2 ring-primary-100'
                    : 'border-gray-200'
                } ${isWeekendDay ? 'bg-gray-50' : ''}`}
              >
                <div className={`p-4 border-b ${isWeekendDay ? 'bg-gray-100' : 'bg-gray-50'}`}>
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-900">
                      {format(day, 'EEE')}
                    </div>
                    <div className={`text-lg font-semibold ${
                      isToday ? 'text-primary-600' : 'text-gray-900'
                    }`}>
                      {format(day, 'd')}
                    </div>
                  </div>
                </div>

                <div className="p-3 min-h-[300px]">
                  {isWeekendDay ? (
                    <div className="text-center text-gray-500 text-sm mt-8">
                      Weekend
                    </div>
                  ) : tasksForDay.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-8">
                      No tasks planned
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {tasksForDay.map((planTask) => (
                        <div
                          key={planTask.id}
                          className={`p-3 rounded-lg border text-xs ${getEnergyColor(planTask.task.energy)}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-1">
                              {getEnergyIcon(planTask.task.energy)}
                              <span className="font-medium">
                                {formatTime(planTask.scheduledStart)}
                              </span>
                            </div>
                            <span className="text-xs opacity-75">
                              {formatDuration(planTask.duration)}
                            </span>
                          </div>

                          <div className="font-medium text-sm mb-1 line-clamp-2">
                            {planTask.task.title}
                          </div>

                          {planTask.reasoning && (
                            <div className="text-xs opacity-75 line-clamp-2">
                              {planTask.reasoning}
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-2 text-xs opacity-75">
                            <span>Priority: {planTask.task.priority.toFixed(1)}</span>
                            <span>Effort: {planTask.task.effort}h</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {!plan && !loading && (
          <div className="mt-8 text-center">
            <div className="bg-blue-50 rounded-lg p-8 max-w-2xl mx-auto">
              <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Ready to plan your week?
              </h3>
              <p className="text-blue-700 mb-6">
                Let fastr automatically organize your tasks into an optimal weekly schedule.
                We'll protect your deep work time and match tasks to your energy levels.
              </p>
              <button
                onClick={createAutoPlan}
                disabled={autoPlanning}
                className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                <Sparkles className={`h-5 w-5 mr-2 ${autoPlanning ? 'animate-spin' : ''}`} />
                {autoPlanning ? 'Creating Plan...' : 'Create Auto-Plan'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}