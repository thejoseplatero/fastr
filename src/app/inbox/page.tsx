'use client'

import { useState } from 'react'
import { ArrowLeft, Upload, Sparkles, Check, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { ParsedTask } from '@/types'

export default function InboxPage() {
  const [step, setStep] = useState<'input' | 'review' | 'success'>('input')
  const [inputText, setInputText] = useState('')
  const [inputType, setInputType] = useState<'text' | 'email' | 'slack'>('text')
  const [parsedTasks, setParsedTasks] = useState<ParsedTask[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleParse = async () => {
    if (!inputText.trim()) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          type: inputType,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to parse text')
      }

      const data = await response.json()
      setParsedTasks(data.tasks)
      setStep('review')
    } catch (err) {
      setError('Failed to parse text. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTasks = async () => {
    setLoading(true)
    setError('')

    try {
      const promises = parsedTasks.map(task =>
        fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: task.title,
            description: task.description,
            urgency: task.scoring.urgency || 5,
            impact: task.scoring.impact || 5,
            effort: task.scoring.effort || 5,
            energy: task.scoring.energy || 'DEEP',
            dueDate: task.dueDate,
          }),
        })
      )

      await Promise.all(promises)
      setStep('success')
    } catch (err) {
      setError('Failed to save tasks. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const updateTask = (index: number, updates: Partial<ParsedTask>) => {
    setParsedTasks(prev =>
      prev.map((task, i) => (i === index ? { ...task, ...updates } : task))
    )
  }

  if (step === 'success') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-green-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-6">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Tasks Added Successfully!
          </h1>
          <p className="text-gray-600 mb-8">
            {parsedTasks.length} task{parsedTasks.length !== 1 ? 's' : ''} have been added to your task list.
          </p>
          <div className="space-x-4">
            <Link
              href="/tasks"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              View Tasks
            </Link>
            <button
              onClick={() => {
                setStep('input')
                setInputText('')
                setParsedTasks([])
                setError('')
              }}
              className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Add More Tasks
            </button>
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
          <h1 className="text-3xl font-bold text-gray-900">Universal Inbox</h1>
          <p className="text-gray-600 mt-2">
            Paste text from anywhere - emails, Slack, Jira, or notes. We'll parse and score tasks automatically.
          </p>
        </header>

        {step === 'input' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Source Type
                </label>
                <div className="flex space-x-4">
                  {[
                    { value: 'text', label: 'General Text' },
                    { value: 'email', label: 'Email' },
                    { value: 'slack', label: 'Slack Message' },
                  ].map(type => (
                    <label key={type.value} className="flex items-center">
                      <input
                        type="radio"
                        value={type.value}
                        checked={inputType === type.value}
                        onChange={(e) => setInputType(e.target.value as any)}
                        className="mr-2"
                      />
                      {type.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="input-text" className="block text-sm font-medium text-gray-700 mb-2">
                  Paste Your Content
                </label>
                <textarea
                  id="input-text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Paste emails, Slack messages, Jira stories, or any text containing tasks..."
                  className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                  <span className="text-red-700">{error}</span>
                </div>
              )}

              <button
                onClick={handleParse}
                disabled={!inputText.trim() || loading}
                className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {loading ? 'Parsing...' : 'Parse Tasks'}
              </button>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-medium text-blue-900 mb-2">Pro Tips</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Include due dates like "by Friday" or "due tomorrow"</li>
                <li>• Mention urgency with words like "urgent", "ASAP", or "critical"</li>
                <li>• Separate multiple tasks with line breaks</li>
                <li>• Include context like Jira ticket numbers or @mentions</li>
              </ul>
            </div>
          </div>
        )}

        {step === 'review' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Review Parsed Tasks</h2>
              <span className="text-sm text-gray-500">
                {parsedTasks.length} task{parsedTasks.length !== 1 ? 's' : ''} found
              </span>
            </div>

            <div className="space-y-4">
              {parsedTasks.map((task, index) => (
                <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        value={task.title}
                        onChange={(e) => updateTask(index, { title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Due Date
                      </label>
                      <input
                        type="date"
                        value={task.dueDate ? task.dueDate.toISOString().split('T')[0] : ''}
                        onChange={(e) => updateTask(index, {
                          dueDate: e.target.value ? new Date(e.target.value) : undefined
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        value={task.description || ''}
                        onChange={(e) => updateTask(index, { description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        rows={2}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Urgency (1-10)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={task.scoring.urgency || 5}
                          onChange={(e) => updateTask(index, {
                            scoring: { ...task.scoring, urgency: parseInt(e.target.value) }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Impact (1-10)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={task.scoring.impact || 5}
                          onChange={(e) => updateTask(index, {
                            scoring: { ...task.scoring, impact: parseInt(e.target.value) }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Effort (1-10 hours)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={task.scoring.effort || 5}
                          onChange={(e) => updateTask(index, {
                            scoring: { ...task.scoring, effort: parseInt(e.target.value) }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Energy Type
                        </label>
                        <select
                          value={task.scoring.energy || 'DEEP'}
                          onChange={(e) => updateTask(index, {
                            scoring: { ...task.scoring, energy: e.target.value as any }
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                          <option value="DEEP">Deep Work</option>
                          <option value="SHALLOW">Shallow Work</option>
                          <option value="CREATIVE">Creative</option>
                          <option value="ADMINISTRATIVE">Administrative</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Confidence:</span>
                      <div className="flex items-center">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${task.confidence * 100}%` }}
                          />
                        </div>
                        <span className="ml-2 text-sm text-gray-600">
                          {Math.round(task.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setParsedTasks(prev => prev.filter((_, i) => i !== index))}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-700">{error}</span>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={() => setStep('input')}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
              >
                Back to Edit
              </button>
              <button
                onClick={handleSaveTasks}
                disabled={parsedTasks.length === 0 || loading}
                className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="h-4 w-4 mr-2" />
                {loading ? 'Saving...' : `Save ${parsedTasks.length} Task${parsedTasks.length !== 1 ? 's' : ''}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}