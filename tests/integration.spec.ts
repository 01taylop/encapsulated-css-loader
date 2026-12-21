import loaderESM from '../lib/index.js'

import { compiler } from './compiler'

import type { Stats } from 'webpack'

const { default: loaderCJS } = await import('../lib/index.cjs')

const getCss = (stats: Stats): string | undefined => {
  const source = stats.toJson({ source: true }).modules?.[0]?.source

  return typeof source === 'string'
    ? /___CSS_LOADER_EXPORT___\.push\(\[module\.id, `([\s\S]*)`, ""\]\);/.exec(source)?.[1]
    : undefined
}

describe.each([
  ['ESM', loaderESM, '../lib/index.js'],
  ['CJS', loaderCJS, '../lib/index.cjs'],
])('Integration tests - %s', (_format, loader, loaderPath) => {

  const CLASS_OPTIONS = { className: 'test' }
  const SCOPE_OPTIONS = { selector: '.test', strategy: 'scope' }

  test('importing the loader', () => {
    expect(loader).toBeDefined()
    expect(typeof loader).toBe('function')
  })

  test.each([
    ['className is not provided', {}, "options misses the property 'className'"],
    ['selector is not provided with the scope strategy', { strategy: 'scope' }, "options misses the property 'selector'"],
    ['strategy is not a valid value', { ...CLASS_OPTIONS, strategy: 'invalid' }, 'options.strategy should be one of these'],
    ['selector is provided with the class strategy', { ...CLASS_OPTIONS, selector: '.test' }, "options has an unknown property 'selector'"],
  ])('throwing an error when %s', async (_scenario, options, expectedMessage) => {
    expect.assertions(1)

    await expect(compiler(loaderPath, 'example.css', options)).rejects.toEqual([
      expect.objectContaining({
        message: expect.stringContaining(expectedMessage),
      }),
    ])
  })

  test.each([
    ['a css file', 'example.css', CLASS_OPTIONS, '.test {\n  h1 {\n    color: #FF69B4;\n  }\n}'],
    ['an scss file', 'example.scss', CLASS_OPTIONS, '.test h1 {\n  color: #FF69B4;\n}'],
    ['a css file with the scope strategy', 'example.css', SCOPE_OPTIONS, '@scope (.test) {\n  h1 {\n    color: #FF69B4;\n  }\n}'],
    ['an scss file with the scope strategy', 'example.scss', SCOPE_OPTIONS, '@scope (.test) {\n  h1 {\n    color: #FF69B4;\n  }\n}'],
    ['nested scss selectors with the scope strategy', 'example-nested.scss', SCOPE_OPTIONS, '@scope (.test) {\n  h1 span {\n    color: #FF69B4;\n  }\n}'],
  ])('encapsulating %s', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test('moving @keyframes and @font-face out of the class wrapper', async () => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, 'example-keyframes.scss', CLASS_OPTIONS)

    expect(getCss(stats)).toBe('@keyframes fade {\n  to {\n    opacity: 0;\n  }\n}\n@font-face {\n  font-family: Example;\n  src: local("Example");\n}\n.test h1 {\n  animation: fade 1s;\n  font-family: Example;\n}')
  })

  test('keeping @keyframes and @font-face inside @scope', async () => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, 'example-keyframes.scss', SCOPE_OPTIONS)

    expect(getCss(stats)).toBe('@scope (.test) {\n  @keyframes fade {\n    to {\n      opacity: 0;\n    }\n  }\n  @font-face {\n    font-family: Example;\n    src: local("Example");\n  }\n  h1 {\n    animation: fade 1s;\n    font-family: Example;\n  }\n}')
  })

  test.each([
    ['@use', 'example-use.scss', CLASS_OPTIONS, '.test h1 {\n  width: 5px;\n}'],
    ['@charset', 'example-charset.scss', CLASS_OPTIONS, '@charset "UTF-8";\n.test h1::before {\n  content: "→";\n}'],
    ['@forward, leaving the forwarded CSS unencapsulated', 'example-forward.scss', CLASS_OPTIONS, '.partial {\n  color: #FF69B4;\n}\n\n.test h1 {\n  color: #FF69B4;\n}'],
  ])('keeping %s above the wrapper', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test.each([
    ['an @import partial', 'example-import.scss', CLASS_OPTIONS, '.test .partial {\n  color: #FF69B4;\n}'],
    ['a module loaded with meta.load-css', 'example-load-css.scss', CLASS_OPTIONS, '.test .partial {\n  color: #FF69B4;\n}'],
    ['a module loaded with meta.load-css with the scope strategy', 'example-load-css.scss', SCOPE_OPTIONS, '@scope (.test) {\n  .partial {\n    color: #FF69B4;\n  }\n}'],
  ])('encapsulating %s', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test('leaving an @use nested in a rule for Sass to reject', async () => {
    expect.assertions(1)

    await expect(compiler(loaderPath, 'example-nested-use.scss', CLASS_OPTIONS)).rejects.toEqual([
      expect.objectContaining({
        message: expect.stringContaining('This at-rule is not allowed here'),
      }),
    ])
  })

})
