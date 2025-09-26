import { ParsedTask } from '@/types'
import { getDefaultTaskScoring } from './scoring'

export function parseInboxText(text: string): ParsedTask[] {
  const tasks: ParsedTask[] = []

  // Split by common delimiters for multiple tasks
  const lines = text
    .split(/\n|\r\n/)
    .map(line => line.trim())
    .filter(line => line.length > 0)

  for (const line of lines) {
    const parsed = parseTaskLine(line)
    if (parsed) {
      tasks.push(parsed)
    }
  }

  // If no tasks were parsed from multiple lines, treat the entire text as one task
  if (tasks.length === 0 && text.trim().length > 0) {
    tasks.push(parseTaskLine(text.trim()) || createFallbackTask(text.trim()))
  }

  return tasks
}

function parseTaskLine(text: string): ParsedTask | null {
  // Remove common prefixes
  const cleanText = text
    .replace(/^[-*•]\s*/, '') // Remove bullet points
    .replace(/^\d+\.\s*/, '') // Remove numbered lists
    .replace(/^TODO:?\s*/i, '') // Remove TODO prefix
    .replace(/^TASK:?\s*/i, '') // Remove TASK prefix
    .trim()

  if (cleanText.length < 3) return null

  const task: ParsedTask = {
    title: '',
    description: undefined,
    dueDate: undefined,
    scoring: {},
    confidence: 0.5, // Default confidence for parsed tasks
  }

  // Extract due date patterns
  const dueDateMatch = cleanText.match(/(?:due|by|deadline)\s*:?\s*([^,\n]+)/i)
  if (dueDateMatch) {
    const dateText = dueDateMatch[1].trim()
    const dueDate = parseDateText(dateText)
    if (dueDate) {
      task.dueDate = dueDate
      // Remove the due date from the title
      task.title = cleanText.replace(dueDateMatch[0], '').trim()
    }
  }

  // If no due date was extracted, use the full cleaned text as title
  if (!task.title) {
    task.title = cleanText
  }

  // Extract description if the text is long enough
  if (task.title.length > 100) {
    const sentences = task.title.split(/[.!?]+/)
    if (sentences.length > 1) {
      task.title = sentences[0].trim()
      task.description = sentences.slice(1).join('. ').trim()
    }
  }

  // Extract JIRA ticket patterns
  const jiraMatch = task.title.match(/([A-Z]{2,}-\d+)/g)
  if (jiraMatch) {
    if (!task.description) {
      task.description = `Related to ${jiraMatch.join(', ')}`
    }
  }

  // Extract Teams/Slack message patterns
  const channelMatch = task.title.match(/#(\w+)/)
  if (channelMatch) {
    if (!task.description) {
      task.description = `From #${channelMatch[1]} channel`
    }
  }

  // Extract @mentions
  const mentionMatch = task.title.match(/@(\w+)/)
  if (mentionMatch) {
    if (!task.description) {
      task.description = `Involves @${mentionMatch[1]}`
    }
  }

  // Extract priority indicators
  if (/urgent|asap|critical|important/i.test(task.title)) {
    task.scoring.urgency = 8
  }

  // Get smart defaults
  task.scoring = {
    ...getDefaultTaskScoring(task.title, task.description, task.dueDate),
    ...task.scoring,
  }

  // Calculate confidence based on extracted information
  let confidence = 0.3 // Base confidence for parsed text
  if (task.dueDate) confidence += 0.2
  if (task.description) confidence += 0.2
  if (Object.keys(task.scoring).length > 0) confidence += 0.3

  task.confidence = Math.min(1, confidence)

  return task
}

function parseDateText(dateText: string): Date | null {
  // Common date patterns
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const lowerText = dateText.toLowerCase().trim()

  // Relative dates
  if (lowerText.includes('today')) return today
  if (lowerText.includes('tomorrow')) return tomorrow
  if (lowerText.includes('next week')) {
    const nextWeek = new Date(today)
    nextWeek.setDate(today.getDate() + 7)
    return nextWeek
  }

  // Days of the week
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  const dayIndex = days.findIndex(day => lowerText.includes(day))
  if (dayIndex !== -1) {
    const targetDate = new Date(today)
    const currentDay = today.getDay()
    const daysUntilTarget = (dayIndex - currentDay + 7) % 7 || 7
    targetDate.setDate(today.getDate() + daysUntilTarget)
    return targetDate
  }

  // Try to parse as a regular date
  const parsed = new Date(dateText)
  if (!isNaN(parsed.getTime()) && parsed > today) {
    return parsed
  }

  return null
}

function createFallbackTask(text: string): ParsedTask {
  return {
    title: text.slice(0, 100), // Limit title length
    description: text.length > 100 ? text.slice(100) : undefined,
    scoring: getDefaultTaskScoring(text),
    confidence: 0.3,
  }
}

export function parseEmailText(text: string): ParsedTask[] {
  // Extract subject line
  const subjectMatch = text.match(/Subject:\s*([^\n\r]+)/i)
  const fromMatch = text.match(/From:\s*([^\n\r]+)/i)

  if (subjectMatch) {
    const subject = subjectMatch[1].trim()
    const from = fromMatch ? fromMatch[1].trim() : undefined

    return [{
      title: subject,
      description: from ? `Email from ${from}` : 'Email task',
      scoring: getDefaultTaskScoring(subject),
      confidence: 0.6,
    }]
  }

  // Fallback to regular parsing
  return parseInboxText(text)
}

export function parseSlackMessage(text: string): ParsedTask[] {
  // Extract Slack message metadata
  const userMatch = text.match(/@(\w+)/)
  const channelMatch = text.match(/#(\w+)/)
  const timeMatch = text.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i)

  const cleanText = text
    .replace(/@\w+/g, '') // Remove @mentions
    .replace(/#\w+/g, '') // Remove #channels
    .replace(/\d{1,2}:\d{2}\s*(?:AM|PM)?/gi, '') // Remove timestamps
    .trim()

  const tasks = parseInboxText(cleanText)

  // Enhance with Slack metadata
  tasks.forEach(task => {
    const metadata = []
    if (userMatch) metadata.push(`from @${userMatch[1]}`)
    if (channelMatch) metadata.push(`in #${channelMatch[1]}`)
    if (timeMatch) metadata.push(`at ${timeMatch[1]}`)

    if (metadata.length > 0) {
      task.description = `${task.description || ''} Slack message ${metadata.join(' ')}.`.trim()
    }

    // Slack messages tend to be urgent
    if (!task.scoring.urgency) {
      task.scoring.urgency = 6
    }
  })

  return tasks
}