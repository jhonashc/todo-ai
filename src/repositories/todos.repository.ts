import type {
  CompleteTodoToolInput,
  ListTodosToolInput,
} from '@/ai/todos-ai.tools'

import { sql } from '@/db/client'

import type { Todo, TodoRow } from '@/interfaces/todos.interface'

import { TodosMapper } from '@/mappers/todos.mapper'

import type { CreateTodoInput } from '@/schemas/todos.schema'

export class TodosRepository {
  async createTodo({
    title,
    description,
  }: CreateTodoInput): Promise<Todo | null> {
    const [row] = await sql<TodoRow[]>`
      INSERT INTO todos (title, description)
      VALUES (${title}, ${description})
      RETURNING id, title, description, completed, created_at
    `

    return row ? TodosMapper.toTodo(row) : null
  }

  async listTodos({ search, completed }: ListTodosToolInput): Promise<Todo[]> {
    // escapa %, _ y \ para buscarlos como texto literal
    const term = search?.trim().replace(/[\\%_]/g, '\\$&')

    const searchFilter = term
      ? sql`AND (
        unaccent(title) ILIKE unaccent(${`%${term}%`})
        OR unaccent(description) ILIKE unaccent(${`%${term}%`})
      )`
      : sql``

    const completedFilter =
      completed !== null ? sql`AND completed = ${completed}` : sql``

    const rows = await sql<TodoRow[]>`
      SELECT id, title, description, completed, created_at
      FROM todos
      WHERE TRUE ${searchFilter} ${completedFilter}
      ORDER BY created_at DESC
      LIMIT 5
    `

    return rows.map((row) => TodosMapper.toTodo(row))
  }

  async completeTodo({ id }: CompleteTodoToolInput): Promise<Todo | null> {
    const [row] = await sql<TodoRow[]>`
      UPDATE todos
      SET completed = TRUE
      WHERE id = ${id}
      RETURNING id, title, description, completed, created_at
    `

    return row ? TodosMapper.toTodo(row) : null
  }
}
