export type EnergyType = 'DEEP' | 'SHALLOW' | 'CREATIVE' | 'ADMINISTRATIVE'

export type TaskStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'ON_HOLD'

export interface TaskScoring {
  urgency: number // 1-10
  impact: number // 1-10
  effort: number // 1-10 (hours)
  energy: EnergyType
}

export interface TaskPriority {
  score: number
  confidence: number // 0-1
  reasoning: string
}

export interface ParsedTask {
  title: string
  description?: string
  dueDate?: Date
  scoring: Partial<TaskScoring>
  confidence: number
}

export interface PlanCapacity {
  deepWork: number // minutes per day
  shallowWork: number // minutes per day
}

export interface ScheduledTask {
  taskId: string
  scheduledDate: Date
  scheduledStart: Date
  duration: number // minutes
  reasoning: string
}