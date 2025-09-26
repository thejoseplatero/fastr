'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Target, Clock, Zap, Check, AlertCircle, RefreshCw, Plus } from 'lucide-react'
import Link from 'next/link'
import { calculateTaskPriority } from '@/lib/scoring'
import { EnergyType } from '@/types'

interface Task {
  id: string
  title: string
  description?: string
  urgency: number
  impact: number
  effort: number
  energy: string
  priority: number
  confidence: number
  status: string
  dueDate?: string
  createdAt: string
}

interface TodayTask extends Task {
  reasoning: string
  currentPriority: number
}

export default function TodayPage() {
  const [tasks, setTasks] = useState<TodayTask[]>([])
  const [loading, setLoading] = useState(true)
  const [currentEnergyType, setCurrentEnergyType] = useState<EnergyType>('DEEP')
  const [timeOfDay, setTimeOfDay] = useState('')

  useEffect(() => {
    // Determine time of day and default energy type
    const hour = new Date().getHours()
    if (hour < 12) {
      setTimeOfDay('morning')
      setCurrentEnergyType('DEEP')
    } else if (hour < 17) {
      setTimeOfDay('afternoon')
      setCurrentEnergyType('SHALLOW')
    } else {
      setTimeOfDay('evening')
      setCurrentEnergyType('ADMINISTRATIVE')
    }

    fetchTodayTasks()
  }, [])

  useEffect(() => {
    if (tasks.length > 0) {
      recalculatePriorities()
    }
  }, [currentEnergyType])

  const fetchTodayTasks = async () => {
    try {
      const response = await fetch('/api/tasks?status=ACTIVE&orderBy=priority&order=desc')
      if (response.ok) {
        const allTasks = await response.json()
        // Get top 5 tasks and calculate their current priorities
        const topTasks = allTasks.slice(0, 5)
        setTasks(topTasks.map((task: Task) => ({
          ...task,
          reasoning: '',
          currentPriority: task.priority,
        })))
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const recalculatePriorities = () => {
    setTasks(prevTasks =>
      prevTasks.map(task => {
        const priority = calculateTaskPriority(
          {
            urgency: task.urgency,
            impact: task.impact,
            effort: task.effort,
            energy: task.energy as EnergyType,
            dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
          },
          currentEnergyType
        )

        return {
          ...task,
          reasoning: priority.reasoning,
          currentPriority: priority.score,
        }
      }).sort((a, b) => b.currentPriority - a.currentPriority)
    )
  }

  const updateTaskStatus = async (taskId: string, status: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        setTasks(prev => prev.filter(task => task.id !== taskId))
      }
    } catch (error) {
      console.error('Error updating task:', error)
    }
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
        return 'bg-blue-100 text-blue-800'
      case 'SHALLOW':
        return 'bg-green-100 text-green-800'
      case 'CREATIVE':
        return 'bg-purple-100 text-purple-800'
      case 'ADMINISTRATIVE':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDueDate = (dateString?: string) => {
    if (!dateString) return null
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return { text: 'Due today', urgent: true }
    if (diffDays === 1) return { text: 'Due tomorrow', urgent: true }
    if (diffDays === -1) return { text: 'Overdue', urgent: true }
    if (diffDays < 0) return { text: `${Math.abs(diffDays)} days overdue`, urgent: true }
    if (diffDays <= 3) return { text: `Due in ${diffDays} days`, urgent: false }

    return { text: `Due ${date.toLocaleDateString()}`, urgent: false }
  }

  const getGreeting = () => {
    if (timeOfDay === 'morning') return 'Good morning!'
    if (timeOfDay === 'afternoon') return 'Good afternoon!'
    return 'Good evening!'
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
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
              <h1 className="text-3xl font-bold text-gray-900">{getGreeting()}</h1>
              <p className="text-gray-600 mt-2">
                Here's what you should focus on right now, optimized for your {currentEnergyType.toLowerCase()} work time.
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => fetchTodayTasks()}
                className="inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <Link
                href="/inbox"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Link>
            </div>
          </div>
        </header>

        <div className="mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-primary-600" />
                  <span className="font-medium text-gray-900">Current Focus Mode:</span>
                </div>
                <select
                  value={currentEnergyType}
                  onChange={(e) => setCurrentEnergyType(e.target.value as EnergyType)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="DEEP">Deep Work</option>
                  <option value="SHALLOW">Shallow Work</option>
                  <option value="CREATIVE">Creative</option>
                  <option value="ADMINISTRATIVE">Administrative</option>
                </select>
              </div>
              <div className="text-sm text-gray-500">
                Tasks are re-prioritized based on your current energy level
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
              <p className="text-gray-600 mb-4">
                You don't have any active tasks right now. Great job!
              </p>
              <Link
                href="/inbox"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Some Tasks
              </Link>
            </div>
          ) : (
            tasks.map((task, index) => {
              const dueInfo = formatDueDate(task.dueDate)
              const isTopPriority = index === 0

              return (
                <div
                  key={task.id}
                  className={`bg-white rounded-lg p-6 shadow-sm border transition-all ${
                    isTopPriority
                      ? 'border-primary-300 ring-2 ring-primary-100'
                      : 'border-gray-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {isTopPriority && (
                          <div className="flex items-center px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-medium">
                            <Target className="h-3 w-3 mr-1" />
                            Focus Now
                          </div>
                        )}
                        <span className="text-xs text-gray-500">#{index + 1}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEnergyColor(task.energy)}`}>
                          {getEnergyIcon(task.energy)}
                          <span className="ml-1">{task.energy.toLowerCase()}</span>
                        </span>
                        {dueInfo && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            dueInfo.urgent ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            <Clock className="h-3 w-3 mr-1 inline" />
                            {dueInfo.text}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{task.title}</h3>
                      {task.description && (
                        <p className="text-gray-600 mb-3">{task.description}</p>
                      )}

                      <div className="bg-blue-50 rounded-lg p-4 mb-4">
                        <div className="flex items-start">
                          <AlertCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <h4 className="font-medium text-blue-900 mb-1">Why work on this now?</h4>
                            <p className="text-blue-800 text-sm">{task.reasoning}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-4">
                          <span>Priority: {task.currentPriority.toFixed(1)}/10</span>
                          <span>Urgency: {task.urgency}/10</span>
                          <span>Impact: {task.impact}/10</span>
                          <span>Effort: {task.effort}h</span>
                        </div>
                        <div className="flex items-center">
                          <span>Confidence: {Math.round(task.confidence * 100)}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => updateTaskStatus(task.id, 'COMPLETED')}
                        className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Complete
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {tasks.length > 0 && (
          <div className="mt-8 text-center">
            <Link
              href="/tasks"
              className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              View All Tasks
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}