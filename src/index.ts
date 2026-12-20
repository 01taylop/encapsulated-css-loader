import { validate } from 'schema-utils'

import type { LoaderContext } from 'webpack'

import { classSchema, scopeSchema } from './options'

import type { LoaderOptions } from './options'

function loader(this: LoaderContext<LoaderOptions>, source: string): string {
  const options = this.getOptions()

  validate(options.strategy === 'scope' ? scopeSchema : classSchema, options, {
    baseDataPath: 'options',
    name: 'Encapsulated CSS Loader',
  })

  return options.strategy === 'scope'
    ? `@scope (${options.selector}) { ${source} }`
    : `.${options.className} { ${source} }`
}

export default loader
