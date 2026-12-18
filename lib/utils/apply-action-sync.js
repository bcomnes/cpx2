/**
 * @author Toru Nagashima <https://github.com/mysticatea>
 * @copyright 2017 Toru Nagashima. All rights reserved.
 * See LICENSE file in root directory for full license.
 */

/**
 * @import { NormalizedOptions } from './normalize-options.js'
 */

import { globSync } from 'tinyglobby'
import createGlobFs from './create-glob-fs.js'
import escapeLiteralParens from './escape-literal-parens.js'

/**
 * Apply the given action to every file which matches to the given pattern.
 *
 * @template T
 * @param {string} pattern - The pattern to find files.
 * @param {NormalizedOptions} options - The option object.
 * @param {(path: string) => T} action - The action function to apply.
 * @returns {T[]} The results array.
 * @private
 */
export default function applyActionSync (pattern, options, action) {
  const results = []
  for (const sourcePath of globSync(escapeLiteralParens(pattern), {
    onlyFiles: !options.includeEmptyDirs,
    followSymbolicLinks: Boolean(options.dereference),
    expandDirectories: false,
    fs: createGlobFs(options.ignore, Boolean(options.dereference))
  })) {
    const result = action(sourcePath)
    results.push(result)
  }

  return results
}
