/* eslint-env node */
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: {
    react: { version: 'detect' },
    'import/resolver': { typescript: true },
    // eslint-plugin-boundaries: declare architectural layers
    'boundaries/elements': [
      { type: 'app', pattern: 'src/app/*' },
      { type: 'feature', pattern: 'src/features/*', capture: ['name'] },
      { type: 'shared', pattern: 'src/(components|hooks|lib|utils|providers|store|layouts|routes|config|types|styles|assets)/*' },
    ],
  },
  plugins: ['@typescript-eslint', 'react', 'react-hooks', 'jsx-a11y', 'import', 'boundaries'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
  ],
  rules: {
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/consistent-type-imports': 'error',
    '@typescript-eslint/explicit-module-boundary-types': 'off',

    // ── Enforce the dependency rule (clean architecture) ──────────────────
    'boundaries/element-types': [
      'error',
      {
        default: 'disallow',
        rules: [
          // App may use anything.
          { from: 'app', allow: ['feature', 'shared'] },
          // A feature may use shared code and ITS OWN files, but NOT other features.
          { from: 'feature', allow: ['shared', ['feature', { name: '${from.name}' }]] },
          // Shared code may only use other shared code — never a feature.
          { from: 'shared', allow: ['shared'] },
        ],
      },
    ],
    // Forbid reaching into a feature's internals — import from its index barrel.
    'import/no-internal-modules': [
      'error',
      { allow: ['@/features/*', '@/features/*/index.ts', '@/**', '*'] },
    ],
  },
  overrides: [
    {
      files: ['*.test.{ts,tsx}', 'src/test/**'],
      rules: { 'boundaries/element-types': 'off' },
    },
  ],
  ignorePatterns: ['dist', 'coverage', 'node_modules', '*.config.{js,ts,cjs}'],
};
