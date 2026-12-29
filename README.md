# 🎨 Encapsulated CSS Loader

[![Test](https://github.com/01taylop/encapsulated-css-loader/actions/workflows/test.yml/badge.svg)](https://github.com/01taylop/encapsulated-css-loader/actions/workflows/test.yml)

![Node Versions Supported](https://img.shields.io/node/v/encapsulated-css-loader?color=blue)

A webpack loader to encapsulate CSS in a class name or a native CSS `@scope` rule to prevent styles from leaking between modules. Ideal for micro-frontend architectures where multiple teams contribute to the same UI.

- [Motivation](#motivation)
- [Example](#example)
- [Usage](#usage)
  - [Installation](#installation)
  - [Configuration](#configuration)
  - [Options](#options)
  - [Sass modules](#sass-modules)

## Motivation

When multiple teams or modules contribute styles to the same application, CSS rules can unintentionally conflict with each other. The global nature of CSS means that styles from one module can leak into others, causing visual bugs that are difficult to trace and fix.

Encapsulated CSS Loader solves this by automatically wrapping all CSS rules with a unique class name - or a native `@scope` rule - ensuring complete style isolation between modules.

This loader is ideal for a decentralised build process, using something unique to the module (e.g., repository name) as the encapsulation class name or selector. When rendering the module, apply the same unique class name to the relevant container to ensure that CSS rules are scoped correctly.

## Example

**example.scss:**

```scss
h1 {
  color: red;
}

.example {
  background-color: #FF69B4;

  p {
    color: #570861;
  }
}
```

**example.scss after encapsulation, using `className: 'test'`:**

```css
.test h1 {
  color: red;
}

.test .example {
  background-color: #FF69B4;
}

.test .example p {
  color: #570861;
}
```

**example.scss after encapsulation, using `selector: '.test'`:**

```css
@scope (.test) {
  h1 {
    color: red;
  }

  .example {
    background-color: #FF69B4;
  }

  .example p {
    color: #570861;
  }
}
```

## Usage

### Installation

Install the package as a dev dependency along with `sass-loader`:

```bash
# Using npm
npm install -D encapsulated-css-loader sass-loader

# Using yarn
yarn add -D encapsulated-css-loader sass-loader
```

### Configuration

1. Webpack loaders run in reverse order - from bottom to top - so `encapsulated-css-loader` should be the first loader to run. Pass in either a `className` or a `selector` to encapsulate the CSS (see [Options](#options)).

2. The next loader must be `sass-loader` - even if you are not using SCSS in your project.

3. Configure any other CSS loaders - such as `postcss`, `css-loader`, and `style-loader` - as required.

```webpack.config.js
{
  module: {
    rules: [

      // Bundle styles and process with PostCSS.
      {
        test: /\.(sc|c)ss$/,
        use: [
          'style-loader',
          { loader: 'css-loader', options: { sourceMap: true } },
          { loader: 'postcss-loader', options: { postcssOptions: { plugins: ['postcss-preset-env'] } } },
          { loader: 'sass-loader', options: { sourceMap: true } },
          { loader: 'encapsulated-css-loader', options: { className: 'test' } }, // Or { selector: '.test' } to use @scope
        ],
      },

    ]
  }
}
```

### Options

Provide either `className` or `selector` - not both.

| Option | Type | Description |
| --- | --- | --- |
| `className` | `string` | Wraps the CSS in a class selector: `.<className> { ... }`. |
| `selector` | `string` | Wraps the CSS in a native CSS [`@scope`](https://developer.mozilla.org/en-US/docs/Web/CSS/@scope) rule, using the selector as its root: `@scope (<selector>) { ... }`. |

#### Choosing an option

- **Specificity:** `className` adds the class to every selector, so `.test h1` beats a global `h1` or `.title`. `@scope` adds no specificity - `h1` inside `@scope (.test)` beats a global `h1`, but loses to a global `.title`.
- **Browser support:** browsers without [`@scope` support](https://caniuse.com/css-cascade-scope) ignore the whole rule, so none of the module's styles apply. `className` works everywhere.

### Sass modules

`@use`, `@forward` and `@charset` are only valid at the top level of a stylesheet, so the loader moves any of these written at the start of a line above the wrapper, keeping their order. Anything indented inside a rule - and every other at-rule, including `@import` - stays where it is.

CSS that a `@use`-d or `@forward`-ed module outputs itself is therefore **not** encapsulated. Modules that only define variables, mixins, and functions are unaffected. To encapsulate a module's CSS, load it with [`meta.load-css`](https://sass-lang.com/documentation/modules/meta/#load-css) inside the stylesheet instead:

```scss
@use 'sass:meta';

@include meta.load-css('partial');
```

The loader moves `@use 'sass:meta'` above the wrapper, while the `@include` stays inside it. With `className: 'test'`, a `.partial` rule in that module becomes `.test .partial`. With `selector: '.test'`, it becomes `@scope (.test) { .partial { ... } }`.
