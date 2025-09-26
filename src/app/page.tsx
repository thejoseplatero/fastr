import Link from 'next/link'
import { CalendarDays, Inbox, ListTodo, Target } from 'lucide-react'

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            fastr
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Designer Planning Copilot - Capture tasks from any source, get smart priorities, and plan your week automatically.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link
            href="/today"
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-3">
              <Target className="h-6 w-6 text-primary-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Today</h2>
            </div>
            <p className="text-gray-600 text-sm">
              See your top 3-5 tasks with clear reasoning why they're prioritized now.
            </p>
          </Link>

          <Link
            href="/inbox"
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-3">
              <Inbox className="h-6 w-6 text-primary-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Inbox</h2>
            </div>
            <p className="text-gray-600 text-sm">
              Paste messages, emails, or ideas. Auto-parse and score with smart defaults.
            </p>
          </Link>

          <Link
            href="/tasks"
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-3">
              <ListTodo className="h-6 w-6 text-primary-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
            </div>
            <p className="text-gray-600 text-sm">
              Browse all tasks sorted by priority score. See impact, urgency, and effort.
            </p>
          </Link>

          <Link
            href="/planner"
            className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center mb-3">
              <CalendarDays className="h-6 w-6 text-primary-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Planner</h2>
            </div>
            <p className="text-gray-600 text-sm">
              Weekly auto-plan into capacity blocks. Protect deep work time.
            </p>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Quick Capture
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Press <kbd className="px-2 py-1 bg-gray-100 rounded text-xs">⌘K</kbd> anywhere to quickly add a task
            </p>
            <Link
              href="/inbox"
              className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              Start Planning
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}