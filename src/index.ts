import { validate } from 'schema-utils'

import type { LoaderContext } from 'webpack'

import { extractTopLevelAtRules } from './atRules'
import { schema } from './options'

import type { LoaderOptions } from './options'

function loader(this: LoaderContext<LoaderOptions>, source: string): string {
  const options = this.getOptions()

  validate(schema, options, {
    baseDataPath: 'options',
    name: 'Encapsulated CSS Loader',
  })

  const { atRules, remainder } = extractTopLevelAtRules(source)

  const wrapper = 'selector' in options
    ? `@scope (${options.selector}) { ${remainder} }`
    : `.${options.className} { ${remainder} }`

  return atRules ? `${atRules}\n\n${wrapper}` : wrapper
}

export default loader
