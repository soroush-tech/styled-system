import { compare } from './inputs'
import * as local from '../dist/core.mjs'

const previous = await import('../.bench-baseline/dist/core.mjs').catch(() => undefined)

export default compare('core-media', 'ES module', local, previous)
