module.exports = {
  env: {
    browser: true,
    commonjs: true,
    es2021: true,
    jest: true
  },
  extends: ['plugin:sonarjs/recommended', 'standard', 'prettier'],
  plugins: ['prettier'],
  overrides: [
    {
      env: {
        node: true,
      },
      files: ['.eslintrc.{js,cjs}'],
      parserOptions: {
        sourceType: 'script',
      },
    },
  ],
  parserOptions: {
    ecmaVersion: 'latest',
  },
  rules: {
    eqeqeq: 0,
    semi: 0,
    'no-throw-literal': 0,
    'no-prototype-builtins': 0,
    'no-useless-catch': 0,
    'sonarjs/cognitive-complexity': 1,
    'sonarjs/no-useless-catch': 0,
    'prettier/prettier': 0,
    avoidEscape: 0,
    allowTemplateLiterals: 0,
  },
}
