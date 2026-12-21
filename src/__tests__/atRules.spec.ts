import { extractTopLevelAtRules } from '../atRules'

describe('extractTopLevelAtRules', () => {

  const STYLES = 'h1 { color: red; }'

  it.each([
    ['@charset', '@charset "UTF-8";'],
    ['@forward', "@forward 'tokens';"],
    ['@forward with a show clause', "@forward 'tokens' show $colour-red;"],
    ['@use', "@use 'sass:math';"],
    ['@use with a namespace', "@use 'sass:math' as math;"],
    ['@use with a multi-line configuration', "@use 'tokens' with (\n  $colour: red\n);"],
  ])('extracts %s', (_scenario, atRule) => {
    const result = extractTopLevelAtRules(`${atRule}\n${STYLES}`)

    expect(result).toStrictEqual({
      atRules: atRule,
      remainder: STYLES,
    })
  })

  it('extracts multiple at-rules in their original order', () => {
    const source = `@charset 'UTF-8';\n@use 'sass:math';\n${STYLES}\n@forward 'tokens';\n`

    const result = extractTopLevelAtRules(source)

    expect(result).toStrictEqual({
      atRules: "@charset 'UTF-8';\n@use 'sass:math';\n@forward 'tokens';",
      remainder: `${STYLES}\n`,
    })
  })

  it.each([
    ['@import', "@import 'partial';"],
    ['an at-rule indented inside a rule', "h1 {\n  @use 'sass:math';\n}"],
    ['an at-rule on the same line as a rule', "h1 { @use 'sass:math'; }"],
    ['@include', '@include mixin;'],
    ['an at-rule that starts with use', '@user-defined;'],
  ])('leaves %s in place', (_scenario, source) => {
    const result = extractTopLevelAtRules(source)

    expect(result).toStrictEqual({
      atRules: '',
      remainder: source,
    })
  })

  it('returns the source unchanged when it has no at-rules', () => {
    const result = extractTopLevelAtRules(STYLES)

    expect(result).toStrictEqual({
      atRules: '',
      remainder: STYLES,
    })
  })

})
