import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateTaskPriority } from '@/lib/scoring'
import { EnergyType } from '@/types'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const task = await prisma.task.findUnique({
      where: { id: params.id },
      include: {
        goal: true,
        plans: {
          include: {
            plan: true,
          },
        },
      },
    })

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(task)
  } catch (error) {
    console.error('Error fetching task:', error)
    return NextResponse.json(
      { error: 'Failed to fetch task' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const {
      title,
      description,
      urgency,
      impact,
      effort,
      energy,
      status,
      dueDate,
      goalId,
    } = body

    // Recalculate priority if scoring factors changed
    let priority: number | undefined
    let confidence: number | undefined

    if (urgency !== undefined || impact !== undefined || effort !== undefined || energy !== undefined) {
      const existingTask = await prisma.task.findUnique({
        where: { id: params.id },
      })

      if (existingTask) {
        const priorityResult = calculateTaskPriority({
          urgency: urgency ?? existingTask.urgency,
          impact: impact ?? existingTask.impact,
          effort: effort ?? existingTask.effort,
          energy: (energy ?? existingTask.energy) as EnergyType,
          dueDate: dueDate ? new Date(dueDate) : existingTask.dueDate || undefined,
        })
        priority = priorityResult.score
        confidence = priorityResult.confidence
      }
    }

    const task = await prisma.task.update({
      where: { id: params.id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(urgency !== undefined && { urgency }),
        ...(impact !== undefined && { impact }),
        ...(effort !== undefined && { effort }),
        ...(energy !== undefined && { energy }),
        ...(status !== undefined && { status }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(goalId !== undefined && { goalId }),
        ...(priority !== undefined && { priority }),
        ...(confidence !== undefined && { confidence }),
        ...(status === 'COMPLETED' && { completedAt: new Date() }),
      },
      include: {
        goal: true,
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('Error updating task:', error)
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.task.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting task:', error)
    return NextResponse.json(
      { error: 'Failed to delete task' },
      { status: 500 }
    )
  }
}