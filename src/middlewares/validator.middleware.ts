import type { ValidationTargets } from 'hono'
import { zValidator } from '@hono/zod-validator'

import type { z } from 'zod'

export const validate = <
  T extends z.ZodType,
  Target extends keyof ValidationTargets,
>(
  target: Target,
  schema: T,
) =>
  zValidator(target, schema, (result) => {
    if (!result.success) throw result.error
  })
