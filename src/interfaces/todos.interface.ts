export interface TodoRow {
  id: string
  title: string
  description?: string
  completed: boolean
  created_at: Date
}

export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: Date
}
