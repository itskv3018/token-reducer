# Contributing to Token Reducer

Thanks for your interest in contributing!

## Quick Start

```bash
git clone https://github.com/your-username/token-reducer.git
cd token-reducer
npm install
npm run compile
```

Press **F5** in VS Code to launch the Extension Development Host and test your changes live.

## Running Tests

```bash
npm test
```

All 19 tests must pass before submitting a PR.

## Commit Convention

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add support for Ruby comments
fix: preserve string literals during compression
docs: update usage examples
test: add test for CSS comment removal
chore: update dependencies
```

## Adding a New Language

1. Open `src/compressor.ts`
2. Find the `removeComments()` method
3. Add your language to the appropriate `if` block, or add a new handler
4. Add a test in `src/test/standalone.test.ts`
5. Update the language table in `README.md`

## Submitting a PR

1. Fork → branch → change → test → PR
2. Fill out the PR template
3. CI must pass (build + tests)
