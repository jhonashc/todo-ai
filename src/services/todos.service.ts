import { HTTPException } from 'hono/http-exception'

import { Todo } from '@/interfaces/todos.interface'

import { TodosRepository } from '@/repositories/todos.repository'

import { CreateTodoInput } from '@/schemas/todos.schema'

export class TodosServie {
  constructor(private readonly todosRepository: TodosRepository) {}

  async createTodo(input: CreateTodoInput): Promise<Todo> {
    const createdTodo = await this.todosRepository.createTodo(input)

    if (!createdTodo) {
      throw new HTTPException(409, {
        message: 'The todo has not been created',
      })
    }

    return createdTodo
  }
}
