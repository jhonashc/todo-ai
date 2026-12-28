import { sql } from '@/db/client'

import { Todo, TodoRow } from '@/interfaces/todos.interface'

import { TodosMapper } from '@/mappers/todos.mapper'

import { CreateTodoInput } from '@/schemas/todos.schema'

export class TodosRepository {
  async createTodo(input: CreateTodoInput): Promise<Todo | null> {
    const [row] = await sql<TodoRow[]>`
        INSERT INTO todos (title, description, completed)
        VALUES (${input.title}, ${input.description}, ${input.completed})
        RETURNING id, title, description, completed, created_at
    `

    return row ? TodosMapper.toTodo(row) : null
  }
}
