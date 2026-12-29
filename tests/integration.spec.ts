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
  const SCOPE_OPTIONS = { selector: '.test' }

  test('importing the loader', () => {
    expect(loader).toBeDefined()
    expect(typeof loader).toBe('function')
  })

  test.each([
    ['neither className nor selector is provided', {}, "options misses the property 'className'"],
    ['both className and selector are provided', { ...CLASS_OPTIONS, ...SCOPE_OPTIONS }, "options has an unknown property 'selector'"],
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
    ['a css file in @scope', 'example.css', SCOPE_OPTIONS, '@scope (.test) {\n  h1 {\n    color: #FF69B4;\n  }\n}'],
    ['an scss file in @scope', 'example.scss', SCOPE_OPTIONS, '@scope (.test) {\n  h1 {\n    color: #FF69B4;\n  }\n}'],
    ['nested scss selectors in @scope', 'nested.scss', SCOPE_OPTIONS, '@scope (.test) {\n  h1 span {\n    color: #FF69B4;\n  }\n}'],
  ])('encapsulating %s', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test('compiling @keyframes and @font-face to the top level with a class name', async () => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, 'keyframes.scss', CLASS_OPTIONS)

    expect(getCss(stats)).toBe('@keyframes fade {\n  to {\n    opacity: 0;\n  }\n}\n@font-face {\n  font-family: Example;\n  src: local("Example");\n}\n.test h1 {\n  animation: fade 1s;\n  font-family: Example;\n}')
  })

  test('compiling @keyframes and @font-face inside @scope with a selector', async () => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, 'keyframes.scss', SCOPE_OPTIONS)

    expect(getCss(stats)).toBe('@scope (.test) {\n  @keyframes fade {\n    to {\n      opacity: 0;\n    }\n  }\n  @font-face {\n    font-family: Example;\n    src: local("Example");\n  }\n  h1 {\n    animation: fade 1s;\n    font-family: Example;\n  }\n}')
  })

  test.each([
    ['@charset', 'charset.scss', CLASS_OPTIONS, '@charset "UTF-8";\n.test h1::before {\n  content: "→";\n}'],
    ['@forward, leaving the forwarded CSS unencapsulated', 'forward.scss', CLASS_OPTIONS, '.partial {\n  color: #FF69B4;\n}\n\n.test h1 {\n  color: #FF69B4;\n}'],
    ['@use', 'use.scss', CLASS_OPTIONS, '.test h1 {\n  width: 5px;\n}'],
  ])('keeping %s above the wrapper', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test.each([
    ['an @import partial', 'import.scss', CLASS_OPTIONS, '.test .partial {\n  color: #FF69B4;\n}'],
    ['a module loaded with meta.load-css', 'load-css.scss', CLASS_OPTIONS, '.test .partial {\n  color: #FF69B4;\n}'],
    ['a module loaded with meta.load-css in @scope', 'load-css.scss', SCOPE_OPTIONS, '@scope (.test) {\n  .partial {\n    color: #FF69B4;\n  }\n}'],
  ])('encapsulating %s', async (_scenario, fixture, options, expectedCss) => {
    expect.assertions(1)

    const stats = await compiler(loaderPath, fixture, options)

    expect(getCss(stats)).toBe(expectedCss)
  })

  test('leaving an @use nested in a rule for Sass to reject', async () => {
    expect.assertions(1)

    await expect(compiler(loaderPath, 'nested-use.scss', CLASS_OPTIONS)).rejects.toEqual([
      expect.objectContaining({
        message: expect.stringContaining('This at-rule is not allowed here'),
      }),
    ])
  })

})
