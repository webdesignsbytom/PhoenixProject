import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // JSON-LD goes through serializeJsonLd (src/utils/seo/jsonLd.js), never a
      // bare JSON.stringify. JSON.stringify leaves `</script>` intact, so user
      // text in a JSON-LD block could close the tag in a pre-rendered page and
      // run as HTML. Item 13 of documents/SECURITY-BASELINE.md.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXElement[openingElement.name.name='script'] > JSXExpressionContainer > CallExpression[callee.object.name='JSON'][callee.property.name='stringify']",
          message: 'Write JSON-LD with serializeJsonLd(data), not JSON.stringify (documents/SECURITY-BASELINE.md, item 13).',
        },
        {
          selector:
            "JSXAttribute[name.name='dangerouslySetInnerHTML'] Property[key.name='__html'] > CallExpression[callee.object.name='JSON'][callee.property.name='stringify']",
          message: 'Write JSON-LD with serializeJsonLd(data), not JSON.stringify (documents/SECURITY-BASELINE.md, item 13).',
        },
      ],
      // React Router route modules export these beside the page
      'react-refresh/only-export-components': [
        'error',
        {
          allowConstantExport: true,
          allowExportNames: ['loader', 'clientLoader', 'action', 'clientAction', 'meta', 'links', 'handle', 'Layout', 'HydrateFallback', 'ErrorBoundary'],
        },
      ],
    },
  },
  {
    // Config files, build scripts and the route list run under Node, not the browser.
    files: ['*.config.js', 'scripts/**/*.{js,mjs}', 'src/routes.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
