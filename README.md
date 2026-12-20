# 🎨 Encapsulated CSS Loader

[![Test](https://github.com/01taylop/encapsulated-css-loader/actions/workflows/test.yml/badge.svg)](https://github.com/01taylop/encapsulated-css-loader/actions/workflows/test.yml)

![Node Versions Supported](https://img.shields.io/node/v/encapsulated-css-loader?color=blue)

A webpack loader to encapsulate CSS with a given class name to prevent styles from leaking between modules. Ideal for micro-frontend architectures where multiple teams contribute to the same UI.

- [Motivation](#motivation)
- [Example](#example)
- [Usage](#usage)
  - [Installation](#installation)
  - [Configuration](#configuration)
  - [Options](#options)

## Motivation

When multiple teams or modules contribute styles to the same application, CSS rules can unintentionally conflict with each other. The global nature of CSS means that styles from one module can leak into others, causing visual bugs that are difficult to trace and fix.

Encapsulated CSS Loader solves this by automatically wrapping all CSS rules with a unique class name, ensuring complete style isolation between modules.

This loader is ideal for a decentralised build process, using something unique to the module (e.g., repository name) as the encapsulation class name. When rendering the module, apply the same unique class name to the relevant container to ensure that CSS rules are scoped correctly.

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

**example.scss after encapsulation, using "test" as the class name:**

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

1. Webpack loaders run in reverse order - from bottom to top - so `encapsulated-css-loader` should be the first loader to run. Pass in the desired `className` to encapsulate the CSS - or see [Options](#options) to use `@scope` instead.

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
          { loader: 'encapsulated-css-loader', options: { className: 'test' } },
        ],
      },

    ]
  }
}
```

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `strategy` | `'class' \| 'scope'` | `'class'` | `'class'` wraps the CSS in a class selector. `'scope'` wraps it in a native CSS [`@scope`](https://developer.mozilla.org/en-US/docs/Web/CSS/@scope) rule. |
| `className` | `string` | - | The class name to encapsulate the CSS in. Required when `strategy` is `'class'`. |
| `selector` | `string` | - | The selector to use as the `@scope` root. Required when `strategy` is `'scope'`. |

With the `scope` strategy, the CSS is wrapped in `@scope (<selector>) { ... }` rather than `.<className> { ... }`:

```webpack.config.js
{ loader: 'encapsulated-css-loader', options: { selector: '.test', strategy: 'scope' } }
```
