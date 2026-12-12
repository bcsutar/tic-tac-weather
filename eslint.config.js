import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

// Atomic Design layer rules: a layer may only import from layers below it.
const layers = ['atoms', 'molecules', 'organisms', 'templates', 'pages'];
const above = (l) => layers.slice(layers.indexOf(l) + 1);

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  {
    // Edge Functions run on Deno, which has its own global object.
    files: ['supabase/functions/**/*.ts'],
    languageOptions: { globals: { Deno: 'readonly' } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  ...['atoms', 'molecules', 'organisms', 'templates'].map((l) => ({
    files: [`src/components/${l}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [...above(l).map((a) => `**/${a}/**`), '**/hooks/**', '**/services/**'] },
      ],
    },
  })),
  {
    // Pages wire hooks to templates. Only hooks may call services.
    files: ['src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['**/services/**'] }],
    },
  },
  {
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: ['react', '@base-ui/*', '**/components/**', '**/services/**'] },
      ],
    },
  },
  prettier,
);
