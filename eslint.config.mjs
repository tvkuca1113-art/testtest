import coreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

/**
 * Flat Config. eslint-config-next 16 liefert bereits Flat-Config-Arrays,
 * deshalb ohne FlatCompat.
 */
const config = [
  ...coreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Externe Schriften, Skripte und Bilder sind bewusst ausgeschlossen.
      '@next/next/no-page-custom-font': 'error',
      '@next/next/no-sync-scripts': 'error',
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'scripts/**',
      'tests/**',
      'audit-output/**',
      'next-env.d.ts',
    ],
  },
]

export default config
