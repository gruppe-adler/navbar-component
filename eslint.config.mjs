import love from 'eslint-config-love';
import stylistic from '@stylistic/eslint-plugin';

export default [
    {
        ignores: ['lib/**']
    },
    {
        ...love,
        files: ['src/**/*.ts', 'test/**/*.ts']
    },
    {
        // formatting: standard style, but with 4 spaces and semicolons
        files: ['src/**/*.ts', 'test/**/*.ts'],
        ...stylistic.configs.customize({
            indent: 4,
            semi: true,
            braceStyle: '1tbs',
            commaDangle: 'never'
        })
    },
    {
        files: ['src/**/*.ts', 'test/**/*.ts'],
        rules: {
            '@stylistic/space-before-function-paren': ['error', 'always'],
            '@stylistic/member-delimiter-style': ['error', {
                multiline: { delimiter: 'none' },
                singleline: { delimiter: 'comma', requireLast: false }
            }],
            // not part of standard style
            '@stylistic/arrow-parens': 'off',
            '@stylistic/max-statements-per-line': 'off',
            '@typescript-eslint/strict-boolean-expressions': 'off',
            // flags every array index
            '@typescript-eslint/no-magic-numbers': 'off',
            // the v flag needs much newer browsers than the build targets
            'require-unicode-regexp': 'off',
            '@typescript-eslint/prefer-destructuring': ['error', {
                VariableDeclarator: { array: true, object: true },
                AssignmentExpression: { array: false, object: false }
            }]
        }
    },
    {
        // casting query results and stubbing browser APIs is normal in DOM tests
        files: ['test/**/*.ts'],
        rules: {
            '@typescript-eslint/no-unsafe-type-assertion': 'off',
            '@typescript-eslint/non-nullable-type-assertion-style': 'off',
            '@typescript-eslint/class-methods-use-this': 'off',
            '@typescript-eslint/no-empty-function': 'off'
        }
    }
];
