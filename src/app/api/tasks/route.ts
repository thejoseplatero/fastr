import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateTaskPriority } from '@/lib/scoring'
import { EnergyType } from '@/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'ACTIVE'
    const orderBy = searchParams.get('orderBy') || 'priority'
    const order = searchParams.get('order') || 'desc'

    const tasks = await prisma.task.findMany({
      where: {
        status,
      },
      include: {
        goal: true,
      },
      orderBy: {
        [orderBy]: order,
      },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      title,
      description,
      urgency = 5,
      impact = 5,
      effort = 5,
      energy = 'DEEP',
      dueDate,
      goalId,
    } = body

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    // Calculate priority score
    const priority = calculateTaskPriority({
      urgency,
      impact,
      effort,
      energy: energy as EnergyType,
      dueDate: dueDate ? new Date(dueDate) : undefined,
    })

    const task = await prisma.task.create({
      data: {
        title,
        description,
        urgency,
        impact,
        effort,
        energy,
        priority: priority.score,
        confidence: priority.confidence,
        dueDate: dueDate ? new Date(dueDate) : null,
        goalId,
      },
      include: {
        goal: true,
      },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json(
      { error: 'Failed to create task' },
      { status: 500 }
    )
  }
}