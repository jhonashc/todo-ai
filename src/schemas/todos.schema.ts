import z from 'zod'

export const createTodoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title cannot be empty')
    .max(255, 'Title cannot exceed 255 characters'),
  description: z.string().trim().nullable().optional(),
  completed: z.boolean().default(false),
})

export type CreateTodoInput = z.infer<typeof createTodoSchema>
