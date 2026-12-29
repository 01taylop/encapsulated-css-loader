import type { Schema } from 'schema-utils/declarations/validate'

const schema: Schema = {
  oneOf: [{
    additionalProperties: false,
    properties: {
      className: {
        description: 'Define the class name in which you would like to encapsulate your CSS.',
        minLength: 1,
        type: 'string',
      },
    },
    required: ['className'],
    type: 'object',
  }, {
    additionalProperties: false,
    properties: {
      selector: {
        description: 'Define the CSS selector to use as the root of a native CSS @scope rule.',
        minLength: 1,
        type: 'string',
      },
    },
    required: ['selector'],
    type: 'object',
  }],
}

interface ClassNameOptions {
  className: string
}

interface SelectorOptions {
  selector: string
}

type LoaderOptions = ClassNameOptions | SelectorOptions

export type {
  LoaderOptions,
}

export {
  schema,
}
