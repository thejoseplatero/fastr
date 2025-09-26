import { NextRequest, NextResponse } from 'next/server'
import { parseInboxText, parseEmailText, parseSlackMessage } from '@/lib/parser'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, type = 'text' } = body

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    let parsedTasks

    switch (type) {
      case 'email':
        parsedTasks = parseEmailText(text)
        break
      case 'slack':
        parsedTasks = parseSlackMessage(text)
        break
      case 'text':
      default:
        parsedTasks = parseInboxText(text)
        break
    }

    return NextResponse.json({
      tasks: parsedTasks,
      count: parsedTasks.length,
    })
  } catch (error) {
    console.error('Error parsing text:', error)
    return NextResponse.json(
      { error: 'Failed to parse text' },
      { status: 500 }
    )
  }
}