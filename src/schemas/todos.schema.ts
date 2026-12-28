import z from 'zod'

export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title cannot exceed 255 characters'),
  description: z.string().trim().nullable().optional(),
})

export const createTodosFromChatSchema = z.object({
  prompt: z.string().trim().min(1).max(500),
})

export type CreateTodoInput = z.infer<typeof createTodoSchema>
export type CreateTodosFromChatInput = z.infer<typeof createTodosFromChatSchema>
