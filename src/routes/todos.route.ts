import { Hono } from 'hono'

import { StatusCodes } from 'http-status-codes'

import { env } from '@/config/env'
import { openai } from '@/config/openai'

import { validate } from '@/middlewares/validator.middleware'

import { TodosRepository } from '@/repositories/todos.repository'

import {
  createTodoSchema,
  createTodosFromChatSchema,
} from '@/schemas/todos.schema'

import { TodosAiService } from '@/services/todos-ai.service'
import { TodosServie } from '@/services/todos.service'

const router = new Hono()

const todosService = new TodosServie(new TodosRepository())

const todosAiService = new TodosAiService(
  openai,
  todosService,
  env.OPENROUTER_MODEL,
)

router.post('/', validate('json', createTodoSchema), async (c) => {
  const createdTodo = await todosService.createTodo(c.req.valid('json'))

  return c.json(
    {
      success: true,
      data: createdTodo,
    },
    StatusCodes.CREATED,
  )
})

router.post('/ai', validate('json', createTodosFromChatSchema), async (c) => {
  const createdTodos = await todosAiService.createTodosFromChat(
    c.req.valid('json'),
  )

  return c.json(
    {
      success: true,
      ...createdTodos,
    },
    StatusCodes.CREATED,
  )
})

export default router
