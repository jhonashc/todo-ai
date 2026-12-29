import { zodResponsesFunction } from 'openai/helpers/zod'
import { z } from 'zod'

import { createTodoSchema } from '@/schemas/todos.schema'

export const createTodoToolSchema = z.object({
  title: createTodoSchema.shape.title.describe(
    'Short, actionable title of the task, in the language the user used.',
  ),
  description: createTodoSchema.shape.description.describe(
    'Extra details given by the user. Null if none. Never invent details.',
  ),
})

const CREATE_TODO_DESCRIPTION = [
  'Creates a new pending task in the todo list.',
  'When to use: user asks to add, write down, or be reminded of a task.',
  'Multi-task rule: call once per task if multiple tasks are mentioned.',
  'Limitations: does not send reminders, notifications, or alarms.',
  'Do not use for: listing, searching, editing, completing, or deleting tasks.',
]

export const tools = [
  zodResponsesFunction({
    name: 'create_todo',
    description: CREATE_TODO_DESCRIPTION.join('\n'),
    parameters: createTodoToolSchema,
  }),
]
