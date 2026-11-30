import { compare } from './inputs'
import * as local from '../dist/position.cjs'

const previous = await import('../.bench-baseline/dist/position.cjs').catch(() => undefined)

export default compare('position', 'CommonJS', local, previous)
