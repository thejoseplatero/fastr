import { EnergyType, TaskScoring, TaskPriority } from '@/types'

interface ScoringConfig {
  urgencyWeight: number
  impactWeight: number
  effortPenalty: number
  energyFitBonus: number
  dueSoonBonus: number
}

const DEFAULT_CONFIG: ScoringConfig = {
  urgencyWeight: 0.3,
  impactWeight: 0.4,
  effortPenalty: 0.2,
  energyFitBonus: 0.1,
  dueSoonBonus: 1.5,
}

export function calculateTaskPriority(
  task: TaskScoring & { dueDate?: Date },
  currentEnergyType: EnergyType = 'DEEP',
  config: ScoringConfig = DEFAULT_CONFIG
): TaskPriority {
  const { urgency, impact, effort, energy } = task
  const { urgencyWeight, impactWeight, effortPenalty, energyFitBonus, dueSoonBonus } = config

  // Base score: urgency × impact, penalized by effort
  let score = (urgency * urgencyWeight + impact * impactWeight) * (1 - effort * effortPenalty / 10)

  // Energy fit bonus
  if (energy === currentEnergyType) {
    score *= (1 + energyFitBonus)
  }

  // Due date urgency
  if (task.dueDate) {
    const daysUntilDue = Math.ceil((task.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    if (daysUntilDue <= 1) {
      score *= dueSoonBonus
    } else if (daysUntilDue <= 3) {
      score *= 1.2
    }
  }

  // Calculate confidence based on how many defaults were used
  const hasCustomUrgency = urgency !== 5
  const hasCustomImpact = impact !== 5
  const hasCustomEffort = effort !== 5
  const hasCustomEnergy = energy !== 'DEEP'
  const hasDueDate = !!task.dueDate

  const customFields = [hasCustomUrgency, hasCustomImpact, hasCustomEffort, hasCustomEnergy, hasDueDate]
  const confidence = customFields.filter(Boolean).length / customFields.length

  // Generate reasoning
  const reasoning = generateReasoningText(task, currentEnergyType, score, confidence)

  return {
    score: Math.max(0, Math.min(10, score)),
    confidence,
    reasoning,
  }
}

function generateReasoningText(
  task: TaskScoring & { dueDate?: Date },
  currentEnergyType: EnergyType,
  score: number,
  confidence: number
): string {
  const reasons: string[] = []

  // Impact and urgency
  if (task.impact >= 8) {
    reasons.push('high impact')
  } else if (task.impact >= 6) {
    reasons.push('moderate impact')
  }

  if (task.urgency >= 8) {
    reasons.push('very urgent')
  } else if (task.urgency >= 6) {
    reasons.push('somewhat urgent')
  }

  // Effort consideration
  if (task.effort <= 3) {
    reasons.push('quick to complete')
  } else if (task.effort >= 8) {
    reasons.push('requires significant effort')
  }

  // Energy fit
  if (task.energy === currentEnergyType) {
    reasons.push(`fits your ${currentEnergyType.toLowerCase()} work block`)
  }

  // Due date
  if (task.dueDate) {
    const daysUntilDue = Math.ceil((task.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    if (daysUntilDue <= 1) {
      reasons.push('due tomorrow or today')
    } else if (daysUntilDue <= 3) {
      reasons.push('due soon')
    }
  }

  let text = reasons.length > 0 ? `Priority because it's ${reasons.join(', ')}.` : 'Scored based on default values.'

  if (confidence < 0.5) {
    text += ' Low confidence - consider reviewing the task details.'
  }

  return text
}

export function getDefaultTaskScoring(
  title: string,
  description?: string,
  dueDate?: Date
): Partial<TaskScoring> {
  const scoring: Partial<TaskScoring> = {}

  // Smart defaults based on keywords
  const titleLower = title.toLowerCase()
  const descLower = description?.toLowerCase() || ''
  const text = `${titleLower} ${descLower}`

  // Urgency keywords
  if (text.includes('urgent') || text.includes('asap') || text.includes('critical')) {
    scoring.urgency = 9
  } else if (text.includes('soon') || text.includes('important')) {
    scoring.urgency = 7
  } else if (text.includes('when you can') || text.includes('eventually')) {
    scoring.urgency = 3
  }

  // Impact keywords
  if (text.includes('launch') || text.includes('release') || text.includes('client')) {
    scoring.impact = 8
  } else if (text.includes('meeting') || text.includes('review') || text.includes('feedback')) {
    scoring.impact = 6
  } else if (text.includes('cleanup') || text.includes('organize') || text.includes('update')) {
    scoring.impact = 4
  }

  // Effort keywords
  if (text.includes('quick') || text.includes('small') || text.includes('minor')) {
    scoring.effort = 2
  } else if (text.includes('complex') || text.includes('major') || text.includes('redesign')) {
    scoring.effort = 8
  } else if (text.includes('research') || text.includes('design') || text.includes('prototype')) {
    scoring.effort = 6
  }

  // Energy type based on task type
  if (text.includes('research') || text.includes('design') || text.includes('prototype') || text.includes('creative')) {
    scoring.energy = 'CREATIVE'
  } else if (text.includes('meeting') || text.includes('email') || text.includes('admin') || text.includes('organize')) {
    scoring.energy = 'ADMINISTRATIVE'
  } else if (text.includes('review') || text.includes('test') || text.includes('update')) {
    scoring.energy = 'SHALLOW'
  }

  // Due date urgency
  if (dueDate) {
    const daysUntilDue = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    if (daysUntilDue <= 1 && !scoring.urgency) {
      scoring.urgency = 9
    } else if (daysUntilDue <= 3 && !scoring.urgency) {
      scoring.urgency = 7
    }
  }

  return scoring
}