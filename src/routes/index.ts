import { Hono } from 'hono'

import todosRouter from '@/routes/todos.route'

const routes = new Hono()

routes.route('/todos', todosRouter)

export default routes
