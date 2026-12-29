# encapsulated-css-loader

## 2.2.0

### Minor Changes

- 2346213: Added a `selector` option to encapsulate CSS in a native `@scope` rule instead of a class

### Patch Changes

- 2346213: Kept top-level `@charset`, `@forward` and `@use` rules above the wrapper, fixing Sass errors for `@use` and `@forward` and invalid CSS for `@charset`
- 2346213: Rejected an empty `className`, which produced an invalid selector

## 2.1.1

### Patch Changes

- 48894c1: Fixed TypeScript types for CommonJS consumers
- 48894c1: Raised the minimum `schema-utils` version to 4.8.3 to resolve an `ajv` security advisory

## 2.1.0

### Minor Changes

- 6ff9ae2: Added ESM output and migrated to TypeScript
