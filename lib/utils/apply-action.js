/**
 * @author Toru Nagashima <https://github.com/mysticatea>
 * @copyright 2017 Toru Nagashima. All rights reserved.
 * See LICENSE file in root directory for full license.
 */

/**
 * @import { NormalizedOptions } from './normalize-options.js'
 */

import { glob } from 'tinyglobby'
import createGlobFs from './create-glob-fs.js'
import escapeLiteralParens from './escape-literal-parens.js'
import pMap from 'p-map'

/**
 * Apply the given action to every file which matches to the given pattern.
 *
 * @template T
 * @param {string} pattern - The pattern to find files.
 * @param {NormalizedOptions} options - The option object.
 * @param {(path: string) => T} action - The action function to apply.
 * @returns {Promise<any[]>} The promise which will go fulfilled after done.
 * @private
 */
export default async function applyAction (pattern, options, action) {
  const sourcePaths = await glob(escapeLiteralParens(pattern), {
    onlyFiles: !options.includeEmptyDirs,
    followSymbolicLinks: Boolean(options.dereference),
    expandDirectories: false,
    fs: createGlobFs(options.ignore, Boolean(options.dereference))
  })
  try {
    return await pMap(sourcePaths, action, { concurrency: 5, stopOnError: false })
  } catch (error) {
    if (error instanceof AggregateError && error.errors.length === 1) throw error.errors[0]
    throw error
  }
}
