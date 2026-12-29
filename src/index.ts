import { validate } from 'schema-utils'

import type { Schema } from 'schema-utils/declarations/validate'
import type { LoaderContext } from 'webpack'

const schema: Schema = {
  oneOf: [{
    additionalProperties: false,
    properties: {
      className: {
        description: 'Define the class name in which you would like to encapsulate your CSS.',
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

function loader(this: LoaderContext<LoaderOptions>, source: string): string {
  const options = this.getOptions()

  validate(schema, options, {
    baseDataPath: 'options',
    name: 'Encapsulated CSS Loader',
  })

  return 'selector' in options
    ? `@scope (${options.selector}) { ${source} }`
    : `.${options.className} { ${source} }`
}

export default loader
