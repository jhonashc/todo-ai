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

interface ChatResponse {
  message: string
  data: Todo[]
}

type Handler = (args: unknown, created: Todo[]) => Promise<unknown>

export class TodosAiService {
  constructor(
    private readonly todosService: TodosServie,
    private readonly model: string,
  ) {}

  private readonly handlers: Record<ToolName, Handler> = {
    [ToolName.CREATE_TODO]: async (args, created) => {
      const input = createTodoSchema.parse(createTodoToolSchema.parse(args))

      const createdTodo = await this.todosService.createTodo(input)
      created.push(createdTodo)

      return createdTodo
    },
    [ToolName.LIST_TODOS]: async (args, todos) => {
      const filters = listTodosToolSchema.parse(args)

      const todosFounded = await this.todosService.listTodos(filters)
      todos.push(...todosFounded)

      return todosFounded
    },
    [ToolName.COMPLETE_TODO]: async (args, todos) => {
      const { id } = completeTodoToolSchema.parse(args)

      const completedTodo = await this.todosService.completeTodo({ id })
      todos.push(completedTodo)

      return completedTodo
    },
  }

  async chat({ prompt }: TodoChatInput): Promise<ChatResponse> {
    const input: ResponseInput = [{ role: 'user', content: prompt }]
    const created: Todo[] = []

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
        return { message: response.output_text, data: created }
      }

      input.push(...(response.output as ResponseInput))

      for (const call of calls) {
        input.push({
          type: 'function_call_output',
          call_id: call.call_id,
          output: await this.executeTool(call, created),
        })
      }
    }

    return {
      message: `I couldn't finish everything. Review your tasks before trying again.`,
      data: created,
    }
  }

  private async executeTool(
    call: ResponseFunctionToolCall,
    created: Todo[],
  ): Promise<string> {
    try {
      if (!Object.hasOwn(this.handlers, call.name)) {
        return `Unknown function: ${call.name}`
      }

      const handler = this.handlers[call.name as ToolName]
      const output = await handler(JSON.parse(call.arguments), created)

      return JSON.stringify(output)
    } catch (error) {
      console.error(error)

      return error instanceof z.ZodError
        ? `Invalid arguments: ${z.prettifyError(error)}`
        : 'The tool failed.'
    }
  }
}
