// eslint-config-next 16 ships native flat configs, so no FlatCompat shim.
import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'coverage/**', 'next-env.d.ts', 'samples/**'],
  },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      // `any` would defeat the point of the typed database layer.
      '@typescript-eslint/no-explicit-any': 'error',
      // Silent catch blocks hide real failures. Every catch in this codebase
      // either handles the error or carries a comment saying why it cannot.
      'no-empty': ['error', { allowEmptyCatch: false }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
];

export default config;
