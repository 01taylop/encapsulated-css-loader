import type { Schema } from 'schema-utils/declarations/validate'

const strategyProperty = {
  description: 'Define the encapsulation strategy: "class" (default) wraps CSS in a class selector, "scope" wraps it in a native CSS @scope rule.',
  enum: ['class', 'scope'],
  type: 'string',
} as const satisfies Schema

const classSchema: Schema = {
  additionalProperties: false,
  properties: {
    className: {
      description: 'Define the class name in which you would like to encapsulate your CSS.',
      type: 'string',
    },
    strategy: strategyProperty,
  },
  required: ['className'],
  type: 'object',
}

const scopeSchema: Schema = {
  additionalProperties: false,
  properties: {
    selector: {
      description: 'Define the CSS selector to use as the @scope root.',
      type: 'string',
    },
    strategy: strategyProperty,
  },
  required: ['selector', 'strategy'],
  type: 'object',
}

interface ClassStrategyOptions {
  className: string
  strategy?: 'class'
}

interface ScopeStrategyOptions {
  selector: string
  strategy: 'scope'
}

type LoaderOptions = ClassStrategyOptions | ScopeStrategyOptions

export {
  classSchema,
  scopeSchema,
}

export type {
  LoaderOptions,
}
