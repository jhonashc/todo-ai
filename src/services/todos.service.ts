import type { ListTodosInput } from '@/ai/todos-ai.tools'

import { AppError } from '@/errors/app-error'

import type { Todo } from '@/interfaces/todos.interface'

import { TodosRepository } from '@/repositories/todos.repository'

import type { CreateTodoInput } from '@/schemas/todos.schema'

export class TodosServie {
  constructor(private readonly todosRepository: TodosRepository) {}

  async createTodo(input: CreateTodoInput): Promise<Todo> {
    const createdTodo = await this.todosRepository.createTodo(input)

    if (!createdTodo) {
      throw AppError.conflict('The todo has not been created')
    }

    return createdTodo
  }

  async listTodos(input: ListTodosInput): Promise<Todo[]> {
    return await this.todosRepository.listTodos(input)
  }
}
