import { zodResponsesFunction } from 'openai/helpers/zod'
import { z } from 'zod'

import { createTodoSchema } from '@/schemas/todos.schema'

export enum ToolName {
  CREATE_TODO = 'create_todo',
  LIST_TODOS = 'list_todos',
}

export const createTodoToolSchema = z.object({
  title: createTodoSchema.shape.title.describe(
    'Short, actionable title of the task, in the language the user used.',
  ),
  description: createTodoSchema.shape.description.describe(
    'Extra details given by the user. Null if none. Never invent details.',
  ),
})

export const listTodosToolSchema = z.object({
  search: z
    .string()
    .nullable()
    .describe(
      'Keyword to match in title or description. Null for no text filter.',
    ),
  completed: z
    .boolean()
    .nullable()
    .describe('true = done, false = pending, null = both.'),
})

export const tools = [
  zodResponsesFunction({
    name: ToolName.CREATE_TODO,
    description: [
      'Creates a new pending task in the todo list.',
      'When to use: user asks to add, write down, or be reminded of a task.',
      'Multi-task rule: call once per task if multiple tasks are mentioned.',
      'Limitations: does not send reminders, notifications, or alarms.',
      'Do not use for: listing, searching, editing, completing, or deleting tasks.',
    ].join('\n'),
    parameters: createTodoToolSchema,
  }),
  zodResponsesFunction({
    name: ToolName.LIST_TODOS,
    description: [
      'Lists or searches tasks.',
      'Call it first to get the ID before updating or deleting.',
    ].join('\n'),
    parameters: listTodosToolSchema,
  }),
]

export type ListTodosInput = z.infer<typeof listTodosToolSchema>
