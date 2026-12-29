import { zodResponsesFunction } from 'openai/helpers/zod'
import { z } from 'zod'

import { createTodoSchema } from '@/schemas/todos.schema'

export enum ToolName {
  CREATE_TODO = 'create_todo',
  LIST_TODOS = 'list_todos',
  COMPLETE_TODO = 'complete_todo',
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
      'Single keyword, preferably a word stem (e.g. "proteina"). Null for no text filter.',
    ),
  completed: z
    .boolean()
    .nullable()
    .describe('true = only completed, false = only pending, null = both.'),
})

export const completeTodoToolSchema = z.object({
  id: z.uuid().describe('Task ID returned by list_todos. Never guess it.'),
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
      'Lists or searches existing tasks.',
      'When to use: user asks what tasks they have, what is pending or completed, or looks for a specific task.',
      'Returns only the most recent matches, so the results may not include every task.',
      'Also use it to find the ID of a task before completing it.',
      'Do not use for: creating, editing, or deleting tasks.',
    ].join('\n'),
    parameters: listTodosToolSchema,
  }),
  zodResponsesFunction({
    name: ToolName.COMPLETE_TODO,
    description: [
      'Marks an existing task as completed.',
      'When to use: user says they finished or did a task, or asks to mark it as done.',
      'Call list_todos first to get the task IDs.',
      'Multi-task rule: call once per task if the user mentions several tasks or asks to complete all of them.',
      'If one mention matches several tasks and the user did not ask for all, ask which one.',
      'Do not use for: creating, editing, reopening, or deleting tasks.',
    ].join('\n'),
    parameters: completeTodoToolSchema,
  }),
]

export type ListTodosToolInput = z.infer<typeof listTodosToolSchema>
export type CompleteTodoToolInput = z.infer<typeof completeTodoToolSchema>
