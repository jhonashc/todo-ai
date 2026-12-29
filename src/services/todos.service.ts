import type {
  CompleteTodoToolInput,
  ListTodosToolInput,
} from '@/ai/todos-ai.tools'

import { AppError } from '@/errors/app-error'

import type { Todo } from '@/interfaces/todos.interface'

import type { TodosRepository } from '@/repositories/todos.repository'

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

  listTodos(input: ListTodosToolInput): Promise<Todo[]> {
    return this.todosRepository.listTodos(input)
  }

  async completeTodo(id: CompleteTodoToolInput): Promise<Todo> {
    const completedTodo = await this.todosRepository.completeTodo(id)

    if (!completedTodo) {
      throw AppError.notFound('The todo has not been completed')
    }

    return completedTodo
  }
}
