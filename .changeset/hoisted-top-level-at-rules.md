---
"encapsulated-css-loader": patch
---

Kept top-level `@charset`, `@forward` and `@use` rules above the wrapper, fixing Sass errors for `@use` and `@forward` and invalid CSS for `@charset`
