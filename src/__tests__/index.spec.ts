import loader from '..'

describe('loader', () => {

  const getOptions = jest.fn()
  const mockContext = { getOptions } as unknown as ThisParameterType<typeof loader>

  describe('options validation', () => {

    it.each([
      ['neither className nor selector is provided', {}, /options misses the property 'className'[\s\S]*options misses the property 'selector'/],
      ['both className and selector are provided', { className: 'test', selector: '.test' }, /options has an unknown property 'selector'[\s\S]*options has an unknown property 'className'/],
      ['className is not a string', { className: 123 }, /options.className should be a non-empty string/],
      ['selector is not a string', { selector: 123 }, /options.selector should be a non-empty string/],
      ['className is empty', { className: '' }, /options.className should be a non-empty string/],
      ['selector is empty', { selector: '' }, /options.selector should be a non-empty string/],
      ['an unknown option is provided', { className: 'test', unknown: true }, /options has an unknown property 'unknown'/],
    ])('throws an error when %s', (_scenario, options, expectedError) => {
      getOptions.mockReturnValue(options)

      expect(() => {
        loader.call(mockContext, 'h1 { color: red; }')
      }).toThrow(expectedError)
    })

  })

  describe('className', () => {

    it('encapsulates CSS with the specified class name', () => {
      getOptions.mockReturnValue({ className: 'test' })

      const result = loader.call(mockContext, 'h1 { color: red; }')

      expect(result).toBe('.test { h1 { color: red; } }')
    })

    it('handles empty CSS', () => {
      getOptions.mockReturnValue({ className: 'test' })

      const result = loader.call(mockContext, '')

      expect(result).toBe('.test {  }')
    })

    it('preserves CSS formatting', () => {
      getOptions.mockReturnValue({ className: 'wrapper' })

      const source = 'h1 {\n  color: blue;\n  font-size: 16px;\n}'
      const result = loader.call(mockContext, source)

      expect(result).toBe(`.wrapper { ${source} }`)
    })

  })

  describe('selector', () => {

    it('encapsulates CSS in an @scope rule with the specified selector', () => {
      getOptions.mockReturnValue({ selector: '.test' })

      const result = loader.call(mockContext, 'h1 { color: red; }')

      expect(result).toBe('@scope (.test) { h1 { color: red; } }')
    })

    it('handles empty CSS', () => {
      getOptions.mockReturnValue({ selector: '.test' })

      const result = loader.call(mockContext, '')

      expect(result).toBe('@scope (.test) {  }')
    })

  })

  describe('top-level at-rules', () => {

    it.each([
      ['a class name', { className: 'test' }, '.test { h1 { color: red; } }'],
      ['a selector', { selector: '.test' }, '@scope (.test) { h1 { color: red; } }'],
    ])('places at-rules above the wrapper with %s', (_scenario, options, expectedWrapper) => {
      getOptions.mockReturnValue(options)

      const result = loader.call(mockContext, "@charset 'UTF-8';\n@use 'sass:math';\nh1 { color: red; }")

      expect(result).toBe(`@charset 'UTF-8';\n@use 'sass:math';\n\n${expectedWrapper}`)
    })

    it('handles source with only at-rules', () => {
      getOptions.mockReturnValue({ className: 'test' })

      const result = loader.call(mockContext, "@use 'sass:math';")

      expect(result).toBe("@use 'sass:math';\n\n.test {  }")
    })

  })

})
