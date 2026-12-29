import type {
  ResponseFunctionToolCall,
  ResponseInput,
} from 'openai/resources/responses/responses'

import z from 'zod'

import {
  completeTodoToolSchema,
  createTodoToolSchema,
  listTodosToolSchema,
  ToolName,
  tools,
} from '@/ai/todos-ai.tools'

import { openai } from '@/config/openai'

import type { Todo } from '@/interfaces/todos.interface'

import { createTodoSchema, type TodoChatInput } from '@/schemas/todos.schema'

import { TodosServie } from '@/services/todos.service'

const MAX_STEPS = 5

const INSTRUCTIONS = [
  'You are a todo list assistant.',
  'Reply in the language the user uses, briefly.',
  'You can only create, list, search and complete tasks. If asked for anything else, say you cannot do it yet.',
  'Only say a task was completed if complete_todo confirms it.',
  'For any question about existing tasks, call list_todos again. Do not answer from earlier messages.',
  'When listing tasks, include every task returned by the tool, one per line.',
  'Only mention tasks returned by the tools. Never invent them.',
  'If it is unclear what the task is, ask instead of guessing.',
]

interface ChatData {
  created: Todo[]
  listed: Todo[]
  completed: Todo[]
}

const DATA_KEYS: Record<ToolName, keyof ChatData> = {
  [ToolName.CREATE_TODO]: 'created',
  [ToolName.LIST_TODOS]: 'listed',
  [ToolName.COMPLETE_TODO]: 'completed',
}

interface ChatResponse {
  message: string
  data: ChatData
}

interface ToolExecution {
  output: string
  todos: Todo[]
}

type Handler = (args: unknown) => Promise<Todo[]>

export class TodosAiService {
  constructor(
    private readonly todosService: TodosServie,
    private readonly model: string,
  ) {}

  private readonly handlers: Record<ToolName, Handler> = {
    [ToolName.CREATE_TODO]: async (args) => {
      const input = createTodoSchema.parse(createTodoToolSchema.parse(args))

      return [await this.todosService.createTodo(input)]
    },
    [ToolName.LIST_TODOS]: async (args) => {
      const filters = listTodosToolSchema.parse(args)

      return this.todosService.listTodos(filters)
    },
    [ToolName.COMPLETE_TODO]: async (args) => {
      const { id } = completeTodoToolSchema.parse(args)

      return [await this.todosService.completeTodo({ id })]
    },
  }

  async chat({ prompt }: TodoChatInput): Promise<ChatResponse> {
    const input: ResponseInput = [{ role: 'user', content: prompt }]

    const data: ChatData = { created: [], listed: [], completed: [] }

    for (let step = 0; step < MAX_STEPS; step++) {
      const response = await openai.responses.create({
        model: this.model,
        instructions: INSTRUCTIONS.join('\n'),
        input,
        tools,
        parallel_tool_calls: true,
      })

      const calls = response.output.filter(
        (item) => item.type === 'function_call',
      )

      if (calls.length === 0) {
        return { message: response.output_text, data: this.cleanData(data) }
      }

      input.push(...(response.output as ResponseInput))

      for (const call of calls) {
        const { output, todos } = await this.executeTool(call)

        if (todos.length > 0)
          data[DATA_KEYS[call.name as ToolName]].push(...todos)

        input.push({
          type: 'function_call_output',
          call_id: call.call_id,
          output,
        })
      }
    }

    return {
      message: `I couldn't finish everything. Review your tasks before trying again.`,
      data: this.cleanData(data),
    }
  }

  private async executeTool(
    call: ResponseFunctionToolCall,
  ): Promise<ToolExecution> {
    if (!Object.hasOwn(this.handlers, call.name)) {
      return { output: `Unknown function: ${call.name}`, todos: [] }
    }

    const handler = this.handlers[call.name as ToolName]
    const todos = await handler(JSON.parse(call.arguments))

    return { output: JSON.stringify(todos), todos }
  }

  private cleanData({ created, listed, completed }: ChatData): ChatData {
    const completedById = new Map(completed.map((todo) => [todo.id, todo]))

    const listedById = new Map(
      listed
        .filter((todo) => !completedById.has(todo.id))
        .map((todo) => [todo.id, todo]),
    )

    return {
      created: created.map((todo) => completedById.get(todo.id) ?? todo),
      listed: [...listedById.values()],
      completed: [...completedById.values()],
    }
  }
}
