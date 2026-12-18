/**
 * @author Toru Nagashima <https://github.com/mysticatea>
 * @copyright 2017 Toru Nagashima. All rights reserved.
 * See LICENSE file in root directory for full license.
 */

/**
 * @import { Dirent } from 'node:fs'
 * @import { FileSystemAdapter } from 'tinyglobby'
 */

import fs from 'node:fs'
import path from 'node:path'
import ignore from 'ignore'

/**
 * Convert the given path to a path relative to the current working directory
 * using forward slashes.
 * @param {string} dirPath The directory containing the entry.
 * @param {string} name The entry name.
 * @returns {string}
 */
function relativePath (dirPath, name) {
  return path
    .relative(process.cwd(), path.resolve(dirPath, name))
    .replaceAll('\\', '/')
}

/**
 * Present symlinks as file-like entries when dereferencing is disabled so that
 * they are matched without traversing symlinked directories.
 * @param {Dirent} entry The directory entry.
 * @param {boolean} dereference Whether symlinks should be dereferenced.
 * @returns {Dirent}
 */
function normalizeEntry (entry, dereference) {
  if (dereference || !entry.isSymbolicLink()) {
    return entry
  }
  const fileEntry = Object.create(entry)
  fileEntry.isFile = () => true
  fileEntry.isDirectory = () => false
  return fileEntry
}

/**
 * Create a tinyglobby fs adapter that prunes ignored entries while crawling
 * and preserves glob's symlink matching behavior.
 * @param {string | string[] | undefined} patterns Gitignore patterns.
 * @param {boolean} dereference Whether symlinks should be dereferenced.
 * @returns {FileSystemAdapter}
 * @private
 */
export default function createGlobFs (patterns, dereference) {
  const ig = ignore({ allowRelativePaths: true }).add(patterns ?? [])

  /**
   * @param {string} dirPath
   * @param {Dirent} entry
   * @returns {boolean}
   */
  function isIgnored (dirPath, entry) {
    const rel = relativePath(dirPath, entry.name)
    if (!rel) {
      return false
    }
    return ig.ignores(entry.isDirectory() ? `${rel}/` : rel)
  }

  return /** @type {FileSystemAdapter} */ ({
    /**
     * @param {string} dirPath
     * @param {{ withFileTypes: true }} options
     * @param {(error: NodeJS.ErrnoException | null, entries: Dirent[]) => void} callback
     */
    readdir (dirPath, options, callback) {
      fs.readdir(dirPath, options, (error, entries) => {
        if (error) {
          callback(error, [])
          return
        }
        const normalized = entries.map(entry => normalizeEntry(entry, dereference))
        callback(null, normalized.filter(entry => !isIgnored(dirPath, entry)))
      })
    },
    /**
     * @param {string} dirPath
     * @param {{ withFileTypes: true }} options
     * @returns {Dirent[]}
     */
    readdirSync (dirPath, options) {
      return fs
        .readdirSync(dirPath, options)
        .map(entry => normalizeEntry(entry, dereference))
        .filter(entry => !isIgnored(dirPath, entry))
    }
  })
}
