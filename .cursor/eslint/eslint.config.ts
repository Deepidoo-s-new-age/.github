import { globalIgnores } from 'eslint/config';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import pluginVue from 'eslint-plugin-vue';
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';
import tsParser from '@typescript-eslint/parser';

// Same rules as deesplay/eslint.config.ts. Vue apps copy this file.
export default defineConfigWithVueTs(
	globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/vendor/**', '**/shims/**']),
	pluginVue.configs['flat/essential'],
	vueTsConfigs.recommended,
	eslint.configs.recommended,
	tseslint.configs.recommended,
	tseslint.configs.strict,
	tseslint.configs.stylistic,
	{
		name: 'app/files-to-lint',
		files: ['**/*.{ts,mts,tsx,vue}'],
		languageOptions: {
			parser: vueParser,
			parserOptions: {
				parser: tsParser
			},
			globals: {
				...globals.browser
			}
		}
	},
	{
		rules: {
            'vue/multi-word-component-names': 'off',
            'quotes': ['error', 'single'],
			'curly': ['error', 'all'],
            'semi': ['error', 'always'],
            'comma-dangle': ['error', 'never'],
            'no-console': 'warn',
            'object-curly-spacing': ['error', 'always'],
            'array-bracket-spacing': ['error', 'never'],
            'dot-notation': 'warn',
            'complexity': ['warn', 999],
            'no-debugger': 'warn',
            'no-multiple-empty-lines': 'error',
            'no-trailing-spaces': 'error',
            'no-var': 'error',
            'sort-imports': ['error', {
                'ignoreCase': true,
                'ignoreDeclarationSort': true,
                'ignoreMemberSort': false,
                'memberSyntaxSortOrder': ['none', 'all', 'multiple', 'single'],
                'allowSeparatedGroups': false
            }],
            '@typescript-eslint/no-restricted-types': [
                'error',
                {
                    'types': {
                        'Object': {
                            'message': 'Avoid using the `Object` type. Did you mean `object`?'
                        },
                        'Function': {
                            'message': 'Avoid using the `Function` type. Prefer a specific function type, like `() => void`.'
                        },
                        'Boolean': {
                            'message': 'Avoid using the `Boolean` type. Did you mean `boolean`?'
                        },
                        'Number': {
                            'message': 'Avoid using the `Number` type. Did you mean `number`?'
                        },
                        'String': {
                            'message': 'Avoid using the `String` type. Did you mean `string`?'
                        },
                        'Symbol': {
                            'message': 'Avoid using the `Symbol` type. Did you mean `symbol`?'
                        }
                    }
                }
            ],
            '@typescript-eslint/consistent-type-assertions': 'error',
            '@typescript-eslint/consistent-type-definitions': 'error',
            '@typescript-eslint/explicit-function-return-type': 'error',
            '@typescript-eslint/explicit-member-accessibility': [
                'warn',
                {
                    'accessibility': 'explicit',
                    'ignoredMethodNames': [
                        'constructor'
                    ]
                }
            ],
            '@typescript-eslint/naming-convention': [
                'error',
                { 'selector': 'variableLike', 'format': ['camelCase'], 'leadingUnderscore': 'allow' },
                { 'selector': 'function', 'format': ['camelCase', 'PascalCase'] },
                {
                    'selector': 'default',
                    'format': null,
                    'leadingUnderscore': 'allow',
                    'trailingUnderscore': 'forbid'
                }
            ],
            '@typescript-eslint/no-empty-function': 'error',
            '@typescript-eslint/no-empty-interface': 'error',
            '@typescript-eslint/no-unused-vars': ['error', { 'argsIgnorePattern': '^_' }],
            '@typescript-eslint/no-explicit-any': 'off'
        }
	}
);
