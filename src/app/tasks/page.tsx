'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, ChevronDown, Check, Clock, AlertCircle, Zap } from 'lucide-react'
import Link from 'next/link'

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
  updatedAt: string
  completedAt?: string
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('priority')
  const [sortOrder, setSortOrder] = useState('desc')
  const [filterStatus, setFilterStatus] = useState('ACTIVE')

  useEffect(() => {
    fetchTasks()
  }, [sortBy, sortOrder, filterStatus])

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams({
        status: filterStatus,
        orderBy: sortBy,
        order: sortOrder,
      })

      const response = await fetch(`/api/tasks?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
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
        fetchTasks()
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

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'bg-red-100 text-red-800'
    if (priority >= 6) return 'bg-yellow-100 text-yellow-800'
    if (priority >= 4) return 'bg-blue-100 text-blue-800'
    return 'bg-gray-100 text-gray-800'
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    const date = new Date(dateString)
    const now = new Date()
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Tomorrow'
    if (diffDays === -1) return 'Yesterday'
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`
    if (diffDays <= 7) return `In ${diffDays} days`

    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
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
              <h1 className="text-3xl font-bold text-gray-900">All Tasks</h1>
              <p className="text-gray-600 mt-2">
                {tasks.length} task{tasks.length !== 1 ? 's' : ''} • Sorted by {sortBy}
              </p>
            </div>
            <Link
              href="/inbox"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Tasks
            </Link>
          </div>
        </header>

        <div className="mb-6 flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="priority">Priority</option>
              <option value="dueDate">Due Date</option>
              <option value="createdAt">Created</option>
              <option value="urgency">Urgency</option>
              <option value="impact">Impact</option>
              <option value="effort">Effort</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Order:</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
              <p className="text-gray-600 mb-4">
                {filterStatus === 'ACTIVE'
                  ? "You're all caught up! Add some tasks to get started."
                  : `No ${filterStatus.toLowerCase()} tasks found.`
                }
              </p>
              <Link
                href="/inbox"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Task
              </Link>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority.toFixed(1)} priority
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEnergyColor(task.energy)}`}>
                        {getEnergyIcon(task.energy)}
                        <span className="ml-1">{task.energy.toLowerCase()}</span>
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-gray-600 mb-3">{task.description}</p>
                    )}

                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <span>Urgency: {task.urgency}/10</span>
                        <span>Impact: {task.impact}/10</span>
                        <span>Effort: {task.effort}h</span>
                      </div>
                      {task.dueDate && (
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          <span className={formatDate(task.dueDate)?.includes('ago') ? 'text-red-600' : ''}>
                            Due {formatDate(task.dueDate)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <span>Confidence: {Math.round(task.confidence * 100)}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    {task.status === 'ACTIVE' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'COMPLETED')}
                        className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-md hover:bg-green-200 transition-colors text-sm"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Complete
                      </button>
                    )}
                    {task.status === 'COMPLETED' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'ACTIVE')}
                        className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors text-sm"
                      >
                        Reopen
                      </button>
                    )}
                    <div className="relative">
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}