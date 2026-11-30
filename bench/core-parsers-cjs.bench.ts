import { compare } from './inputs'
import * as local from '../dist/core.cjs'

const previous = await import('../.bench-baseline/dist/core.cjs').catch(() => undefined)

export default compare('core-parsers', 'CommonJS', local, previous)
