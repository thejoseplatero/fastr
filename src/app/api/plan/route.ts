import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { startOfWeek, endOfWeek, addDays, format } from 'date-fns'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { date, deepWorkCapacity = 240, shallowWorkCapacity = 240 } = body

    const targetDate = date ? new Date(date) : new Date()
    const startDate = startOfWeek(targetDate, { weekStartsOn: 1 }) // Monday
    const endDate = endOfWeek(targetDate, { weekStartsOn: 1 }) // Sunday

    // Get active tasks sorted by priority
    const tasks = await prisma.task.findMany({
      where: {
        status: 'ACTIVE',
      },
      orderBy: {
        priority: 'desc',
      },
    })

    // Create or update plan
    const existingPlan = await prisma.plan.findFirst({
      where: {
        startDate,
        endDate,
      },
    })

    let plan
    if (existingPlan) {
      plan = await prisma.plan.update({
        where: { id: existingPlan.id },
        data: {
          deepWorkCapacity,
          shallowWorkCapacity,
        },
      })
      // Clear existing plan tasks
      await prisma.planTask.deleteMany({
        where: { planId: plan.id },
      })
    } else {
      plan = await prisma.plan.create({
        data: {
          name: `Week of ${format(startDate, 'MMM dd, yyyy')}`,
          startDate,
          endDate,
          deepWorkCapacity,
          shallowWorkCapacity,
        },
      })
    }

    // Schedule tasks using simple algorithm
    const scheduledTasks = []
    let currentDate = new Date(startDate)
    let deepCapacityToday = deepWorkCapacity
    let shallowCapacityToday = shallowWorkCapacity

    for (const task of tasks) {
      // Skip if already planned for another week
      const existingPlan = await prisma.planTask.findFirst({
        where: {
          taskId: task.id,
          plan: {
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
        },
      })
      if (existingPlan) continue

      // Estimate duration based on effort (effort * 30 minutes)
      const estimatedDuration = task.effort * 30

      // Skip weekends (Saturday = 6, Sunday = 0)
      while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        currentDate = addDays(currentDate, 1)
        if (currentDate > endDate) break
      }

      if (currentDate > endDate) break

      // Choose time slot based on energy type
      let canSchedule = false
      let scheduledStart = new Date(currentDate)
      let reasoning = ''

      if (task.energy === 'DEEP' || task.energy === 'CREATIVE') {
        if (deepCapacityToday >= estimatedDuration) {
          // Schedule at 9 AM for deep work
          scheduledStart.setHours(9, 0, 0, 0)
          deepCapacityToday -= estimatedDuration
          canSchedule = true
          reasoning = `Scheduled during deep work block because it requires ${task.energy.toLowerCase()} focus.`
        }
      } else {
        if (shallowCapacityToday >= estimatedDuration) {
          // Schedule at 2 PM for shallow work
          scheduledStart.setHours(14, 0, 0, 0)
          shallowCapacityToday -= estimatedDuration
          canSchedule = true
          reasoning = `Scheduled during shallow work block for ${task.energy.toLowerCase()} tasks.`
        }
      }

      if (canSchedule) {
        const planTask = await prisma.planTask.create({
          data: {
            planId: plan.id,
            taskId: task.id,
            scheduledDate: currentDate,
            scheduledStart,
            duration: estimatedDuration,
            reasoning,
          },
        })
        scheduledTasks.push(planTask)

        // Update task with planned information
        await prisma.task.update({
          where: { id: task.id },
          data: {
            plannedDate: currentDate,
            plannedDuration: estimatedDuration,
          },
        })
      } else {
        // Move to next day
        currentDate = addDays(currentDate, 1)
        deepCapacityToday = deepWorkCapacity
        shallowCapacityToday = shallowWorkCapacity

        // Try again with the current task if we haven't exceeded the week
        if (currentDate <= endDate) {
          continue
        }
      }
    }

    // Return the plan with scheduled tasks
    const planWithTasks = await prisma.plan.findUnique({
      where: { id: plan.id },
      include: {
        tasks: {
          include: {
            task: true,
          },
          orderBy: {
            scheduledStart: 'asc',
          },
        },
      },
    })

    return NextResponse.json(planWithTasks)
  } catch (error) {
    console.error('Error creating plan:', error)
    return NextResponse.json(
      { error: 'Failed to create plan' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')

    const targetDate = date ? new Date(date) : new Date()
    const startDate = startOfWeek(targetDate, { weekStartsOn: 1 })
    const endDate = endOfWeek(targetDate, { weekStartsOn: 1 })

    const plan = await prisma.plan.findFirst({
      where: {
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
      include: {
        tasks: {
          include: {
            task: true,
          },
          orderBy: {
            scheduledStart: 'asc',
          },
        },
      },
    })

    return NextResponse.json(plan)
  } catch (error) {
    console.error('Error fetching plan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch plan' },
      { status: 500 }
    )
  }
}