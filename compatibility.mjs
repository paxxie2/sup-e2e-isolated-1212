import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import * as core from './src/math.mjs'
const extension = existsSync(new URL('./src/extension.mjs',import.meta.url)) ? await import('./src/extension.mjs') : {}
const duplicate = Object.keys(extension).filter(key => Object.hasOwn(core,key))
assert.deepEqual(duplicate, [], 'conflicting public math exports')
console.log('Public names unique')
