import { compare } from './inputs'
import * as local from '../dist/prop-types.mjs'

const previous = await import('../.bench-baseline/dist/prop-types.mjs').catch(() => undefined)

export default compare('prop-types', 'ES module', local, previous)
