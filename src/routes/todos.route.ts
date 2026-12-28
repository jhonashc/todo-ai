import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import { TodosRepository } from '@/repositories/todos.repository'

import { createTodoSchema } from '@/schemas/todos.schema'

import { TodosServie } from '@/services/todos.service'

const router = new Hono()

const todosService = new TodosServie(new TodosRepository())

router.post('/', zValidator('json', createTodoSchema), async (c) => {
  const createdTodo = await todosService.createTodo(c.req.valid('json'))

  return c.json(
    {
      success: true,
      data: createdTodo,
    },
    201,
  )
})

export default router
