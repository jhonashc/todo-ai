import OpenAI from 'openai'
import type {
  ResponseFunctionToolCall,
  ResponseInput,
} from 'openai/resources/responses/responses'

import { createTodoToolSchema, tools } from '@/ai/todos-ai.tools'

import { AppError } from '@/errors/app-error'

import type { Todo } from '@/interfaces/todos.interface'

import {
  createTodoSchema,
  type CreateTodosFromChatInput,
} from '@/schemas/todos.schema'

import { TodosServie } from '@/services/todos.service'

const MAX_STEPS = 5
const INSTRUCTIONS = [
  'You are a todo list assistant.',
  'Reply in the language the user uses, briefly.',
  'You can only create tasks. If asked for anything else, say you cannot do it yet.',
  'Only say a task was created if the tool confirms it. If it fails, say which one was not created.',
  'If it is unclear what the task is, ask instead of guessing.',
]

type ToolResult = { tool: 'create_todo'; data: Todo }

export interface CreateTodosFromChatResponse {
  message: string
  data: Todo[]
}

export class TodosAiService {
  constructor(
    private readonly openai: OpenAI,
    private readonly todosService: TodosServie,
    private readonly model: string,
  ) {}

  async createTodosFromChat({
    prompt,
  }: CreateTodosFromChatInput): Promise<CreateTodosFromChatResponse> {
    const input: ResponseInput = [{ role: 'user', content: prompt }]
    const results: ToolResult[] = []

    for (let step = 0; step < MAX_STEPS; step++) {
      const response = await this.openai.responses.create({
        model: this.model,
        instructions: INSTRUCTIONS.join(),
        input,
        tools,
        parallel_tool_calls: true,
      })

      const calls = response.output.filter(
        (item) => item.type === 'function_call',
      )

      if (calls.length === 0) {
        const data = results
          .filter((result) => result.tool === 'create_todo')
          .map((result) => result.data)

        return { message: response.output_text, data }
      }

      input.push(...(response.output as ResponseInput))

      for (const call of calls) {
        input.push({
          type: 'function_call_output',
          call_id: call.call_id,
          output: await this.executeTool(call, results),
        })
      }
    }

    throw AppError.internalServer(
      'The agent exceeded the maximum number of steps',
    )
  }

  private async executeTool(
    call: ResponseFunctionToolCall,
    results: ToolResult[],
  ): Promise<string> {
    try {
      const result = await this.callFunction(
        call.name,
        JSON.parse(call.arguments),
      )
      results.push(result)

      return JSON.stringify(result.data)
    } catch (error) {
      console.error(error)
      return 'The tool failed.'
    }
  }

  private async callFunction(name: string, args: unknown): Promise<ToolResult> {
    if (name === 'create_todo') {
      const input = createTodoSchema.parse(createTodoToolSchema.parse(args))
      const data = await this.todosService.createTodo(input)

      return { tool: 'create_todo', data }
    }

    throw new Error(`Unknown function: ${name}`)
  }
}
