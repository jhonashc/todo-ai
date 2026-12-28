import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'

import { createTodoSchema } from '@/schemas/todos.schema'

const router = new Hono()

router.post('/', zValidator('json', createTodoSchema), (c) => {
  return c.json({
    success: true,
    data: c.req.valid('json'),
  })
})

export default router
