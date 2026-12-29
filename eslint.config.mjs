import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import prettier from 'eslint-plugin-prettier/recommended';
import sonarjs from 'eslint-plugin-sonarjs';
import p4pa from './eslint.local-rules.mjs';
import baseline from './eslint.baseline.mjs';

// Application code, extra packages included: not generated, not tests
const appSource = {
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['**/*.test.ts?(x)', 'src/__tests__/**']
};

export default tseslint.config([
  pluginJs.configs.recommended,
  pluginReact.configs.flat.recommended,
  pluginReact.configs.flat['jsx-runtime'],
  prettier,
  sonarjs.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  {
    ignores: ['dist/', 'coverage/', 'generated/', 'scripts/']
  },
  {
    settings: {
      react: { version: 'detect' }
    },
    languageOptions: {
      globals: globals.browser,
      parser: tseslint.parser,
      parserOptions: {
        projectService: true
      }
    },
    rules: {
      'no-multi-spaces': ['error'],
      'react-refresh/only-export-components': [
        'off',
        { allowConstantExport: true }
      ],
      '@typescript-eslint/consistent-type-definitions': ['warn', 'type'],
      '@typescript-eslint/array-type': ['warn', { default: 'generic' }],
      'sonarjs/assertions-in-tests': 'off',
      'sonarjs/todo-tag': 'warn',
      'sonarjs/cognitive-complexity': ['error', 30],
      'sonarjs/regex-complexity': 'warn',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@mui/icons-material',
              message: 'Usa gli import per percorso: @mui/icons-material/Nome'
            }
          ]
        }
      ],
      '@typescript-eslint/consistent-type-imports': [
        'warn',
        { prefer: 'type-imports' }
      ]
    }
  },
  {
    files: ['*.mjs', '*.cjs', '*.js?(x)'],
    ...tseslint.configs.disableTypeChecked
  },
  {
    files: ['*.mjs'],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['eslint.*.test.mjs'],
    rules: { 'sonarjs/no-empty-test-file': 'off' }
  },
  {
    files: ['**/*.test.ts?(x)'],
    rules: {
      'sonarjs/no-clear-text-protocols': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off'
    }
  },
  {
    ...appSource,
    plugins: { p4pa },
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'max-lines': [
        'error',
        { max: 400, skipBlankLines: true, skipComments: true }
      ],
      'p4pa/architecture': 'error',
      'p4pa/disable-description': 'error',
      'p4pa/todo-ticket': 'error',
      'p4pa/unknown-cast-reason': 'error',
      // superseded by p4pa/todo-ticket, which also requires a ticket
      'sonarjs/todo-tag': 'off'
    }
  },
  {
    ...appSource,
    // the api and utils layers of the core and of every extra package
    ignores: [
      ...appSource.ignores,
      'src/api/**',
      'src/utils/**',
      'src/extra/*/src/api/**',
      'src/extra/*/src/utils/**'
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[property.name='apiClient']",
          message:
            'apiClient is used only inside src/api/** (see ADR-0001): call the domain api module instead.'
        },
        {
          selector: "ImportSpecifier[imported.name='apiClient']",
          message:
            'apiClient is used only inside src/api/** (see ADR-0001): call the domain api module instead.'
        }
      ]
    }
  },
  // Legacy files tolerated as warnings; see eslint.baseline.mjs
  ...(process.env.ESLINT_NO_BASELINE
    ? []
    : Object.entries(baseline).map(([rule, files]) => ({
        files,
        rules: { [rule]: 'warn' }
      })))
]);
