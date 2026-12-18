/**
 * Escape parentheses that are not part of an extglob so they are treated as
 * literal characters by picomatch, matching minimatch/glob behavior.
 * @param {string} pattern The glob pattern to escape.
 * @returns {string} The escaped pattern.
 * @private
 */
export default function escapeLiteralParens (pattern) {
  /** @type {boolean[]} */
  const stack = []
  let result = ''

  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i]

    if (char === '(') {
      const previous = i > 0 ? pattern[i - 1] : ''
      const isExtglob = previous === '?' ||
        previous === '*' ||
        previous === '+' ||
        previous === '@' ||
        previous === '!'
      stack.push(isExtglob)
      result += isExtglob ? '(' : '\\('
      continue
    }

    if (char === ')') {
      const isExtglob = stack.pop() ?? false
      result += isExtglob ? ')' : '\\)'
      continue
    }

    result += char
  }

  return result
}
