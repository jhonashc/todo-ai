import type { Todo, TodoRow } from '@/interfaces/todos.interface'

export class TodosMapper {
  static toTodo(row: TodoRow): Todo {
    return {
      id: row.id,
      title: row.title,
      description: row?.description,
      completed: row.completed,
      createdAt: row.created_at,
    }
  }
}
