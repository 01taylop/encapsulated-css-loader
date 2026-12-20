import loader from '..'

describe('loader', () => {

  const getOptions = jest.fn()
  const mockContext = { getOptions } as unknown as ThisParameterType<typeof loader>

  describe('options validation', () => {

    it.each([
      ['className is missing', {}, /options misses the property 'className'/],
      ['className is not a string', { className: 123 }, /options.className should be a string/],
      ['selector is missing with the scope strategy', { strategy: 'scope' }, /options misses the property 'selector'/],
      ['selector is not a string', { selector: 123, strategy: 'scope' }, /options.selector should be a string/],
      ['strategy is not a valid value', { className: 'test', strategy: 'invalid' }, /options.strategy should be one of these/],
      ['an unknown option is provided', { className: 'test', unknown: true }, /options has an unknown property 'unknown'/],
      ['selector is provided with the class strategy', { className: 'test', selector: '.test', strategy: 'class' }, /options has an unknown property 'selector'/],
      ['className is provided with the scope strategy', { className: 'test', selector: '.test', strategy: 'scope' }, /options has an unknown property 'className'/],
    ])('throws an error when %s', (_scenario, options, expectedError) => {
      getOptions.mockReturnValue(options)

      expect(() => {
        loader.call(mockContext, 'h1 { color: red; }')
      }).toThrow(expectedError)
    })

  })

  describe('class strategy', () => {

    it.each([
      ['by default', { className: 'test' }],
      ['when set explicitly', { className: 'test', strategy: 'class' }],
    ])('encapsulates CSS with the specified class name %s', (_scenario, options) => {
      getOptions.mockReturnValue(options)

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

  describe('scope strategy', () => {

    it('encapsulates CSS in an @scope rule with the specified selector', () => {
      getOptions.mockReturnValue({ selector: '.test', strategy: 'scope' })

      const result = loader.call(mockContext, 'h1 { color: red; }')

      expect(result).toBe('@scope (.test) { h1 { color: red; } }')
    })

    it('handles empty CSS', () => {
      getOptions.mockReturnValue({ selector: '.test', strategy: 'scope' })

      const result = loader.call(mockContext, '')

      expect(result).toBe('@scope (.test) {  }')
    })

  })

  describe('top-level at-rules', () => {

    it.each([
      ['class', { className: 'test' }, '.test { h1 { color: red; } }'],
      ['scope', { selector: '.test', strategy: 'scope' }, '@scope (.test) { h1 { color: red; } }'],
    ])('places at-rules above the wrapper with the %s strategy', (_strategy, options, expectedWrapper) => {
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
