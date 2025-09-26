'use client'

import { useState, useEffect } from 'react'
import { X, Plus, Check, Sparkles } from 'lucide-react'
import { parseInboxText } from '@/lib/parser'
import { ParsedTask } from '@/types'

interface QuickCaptureProps {
  isOpen: boolean
  onClose: () => void
}

export default function QuickCapture({ isOpen, onClose }: QuickCaptureProps) {
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [parsedTask, setParsedTask] = useState<ParsedTask | null>(null)

  useEffect(() => {
    if (isOpen) {
      setInputText('')
      setSuccess(false)
      setParsedTask(null)
      // Focus the input when modal opens
      setTimeout(() => {
        const input = document.getElementById('quick-capture-input')
        input?.focus()
      }, 100)
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return

    setLoading(true)

    try {
      // Parse the input text
      const parsedTasks = parseInboxText(inputText.trim())
      const task = parsedTasks[0] // Take the first task

      if (task) {
        setParsedTask(task)

        // Create the task
        const response = await fetch('/api/tasks', {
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

        if (response.ok) {
          setSuccess(true)
          setTimeout(() => {
            onClose()
            setSuccess(false)
            setInputText('')
            setParsedTask(null)
          }, 1500)
        }
      }
    } catch (error) {
      console.error('Error creating task:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e)
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Plus className="h-5 w-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900">Quick Capture</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {success ? (
            <div className="text-center py-8">
              <div className="bg-green-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Task Added!</h4>
              {parsedTask && (
                <p className="text-gray-600 text-sm">"{parsedTask.title}" has been added to your task list.</p>
              )}
            </div>
          ) : (
            <>
              <div className="mb-4">
                <label htmlFor="quick-capture-input" className="block text-sm font-medium text-gray-700 mb-2">
                  What do you need to do?
                </label>
                <textarea
                  id="quick-capture-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Design the new dashboard layout by Friday..."
                  className="w-full h-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  disabled={loading}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">⌘↵</kbd> to save
                  <span className="mx-2">•</span>
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Esc</kbd> to cancel
                </div>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!inputText.trim() || loading}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                  >
                    {loading ? (
                      <>
                        <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Task
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4 p-3 bg-blue-50 rounded-md">
                <p className="text-xs text-blue-700">
                  💡 Include details like due dates, urgency, or context for better task scoring.
                  Example: "Review design mockups for client meeting tomorrow - high priority"
                </p>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  )
}