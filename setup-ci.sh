#!/bin/bash
# Run from the thelookout-ui folder
set -e

npm install -D prettier prettier-plugin-organize-imports vitest jsdom @testing-library/react @testing-library/dom

npm pkg set scripts.start="vite" \
  scripts.format="prettier --write ." \
  scripts.check-format="prettier --check ." \
  scripts.check-types="tsc -b" \
  scripts.test="vitest run"

cat > .prettierrc.json << 'JSON'
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "bracketSpacing": false,
  "bracketSameLine": false,
  "arrowParens": "always",
  "plugins": ["prettier-plugin-organize-imports"]
}
JSON

printf 'public\nbuild\n' > .prettierignore
grep -qx build .gitignore || echo build >> .gitignore
grep -qx .env .gitignore || echo .env >> .gitignore

cat > vite.config.ts << 'TS'
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {outDir: 'build'},
  test: {environment: 'jsdom'},
});
TS

cat > src/App.test.tsx << 'TS'
import {render} from '@testing-library/react';
import {test} from 'vitest';
import App from './App';

test('renders the app with no errors', () => {
  render(<App />);
});
TS

mkdir -p .github/workflows
cat > .github/workflows/main.yml << 'YML'
name: Main

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  build:
    name: Build and test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check-format
      - run: npm run lint --if-present
      - run: npm run build
      - run: npm test
      - uses: actions/upload-artifact@v4
        with:
          name: build
          path: build
YML

npm run format
npm run check-format
npm run check-types
npm run build
npm test
