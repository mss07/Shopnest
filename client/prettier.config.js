/** @type {import("prettier").Config} */
const config = {
  // Print width - line length that the printer will wrap on
  printWidth: 80,

  // Tab width - number of spaces per indentation-level
  tabWidth: 2,

  // Use tabs instead of spaces
  useTabs: false,

  // Semicolons at the end of statements
  semi: true,

  // Use single quotes instead of double quotes
  singleQuote: true,

  // Quote props in objects when required
  quoteProps: 'as-needed',

  // Use single quotes in JSX
  jsxSingleQuote: true,

  // Trailing commas where valid in ES5 (objects, arrays, etc.)
  trailingComma: 'es5',

  // Spaces between brackets in object literals
  bracketSpacing: true,

  // Put the > of a multi-line JSX element at the end of the last line
  bracketSameLine: false,

  // Include parentheses around a sole arrow function parameter
  arrowParens: 'avoid',

  // Format only a segment of a file
  rangeStart: 0,
  rangeEnd: Infinity,

  // Require a special comment to format
  requirePragma: false,

  // Insert a special @format marker
  insertPragma: false,

  // Wrap prose if it exceeds the print width
  proseWrap: 'preserve',

  // HTML whitespace sensitivity
  htmlWhitespaceSensitivity: 'css',

  // Line ending
  endOfLine: 'lf',

  // Embedded language formatting
  embeddedLanguageFormatting: 'auto',
};

export default config;
