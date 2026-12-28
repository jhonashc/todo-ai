import { sql } from '@/db/client'

import { Todo, TodoRow } from '@/interfaces/todos.interface'

import { TodosMapper } from '@/mappers/todos.mapper'

import type { CreateTodoInput } from '@/schemas/todos.schema'

export class TodosRepository {
  async createTodo(input: CreateTodoInput): Promise<Todo | null> {
    const [row] = await sql<TodoRow[]>`
        INSERT INTO todos (title, description)
        VALUES (${input.title}, ${input.description})
        RETURNING id, title, description, completed, created_at
    `

    return row ? TodosMapper.toTodo(row) : null
  }
}
