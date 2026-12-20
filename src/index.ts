import { validate } from 'schema-utils'

import type { LoaderContext } from 'webpack'

import { extractTopLevelAtRules } from './atRules'
import { classSchema, scopeSchema } from './options'

import type { LoaderOptions } from './options'

function loader(this: LoaderContext<LoaderOptions>, source: string): string {
  const options = this.getOptions()

  validate(options.strategy === 'scope' ? scopeSchema : classSchema, options, {
    baseDataPath: 'options',
    name: 'Encapsulated CSS Loader',
  })

  const { atRules, remainder } = extractTopLevelAtRules(source)

  const wrapper = options.strategy === 'scope'
    ? `@scope (${options.selector}) { ${remainder} }`
    : `.${options.className} { ${remainder} }`

  return atRules ? `${atRules}\n\n${wrapper}` : wrapper
}

export default loader
