import { validate } from 'schema-utils'

import type { LoaderContext } from 'webpack'

import { schema } from './options'

import type { LoaderOptions } from './options'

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
