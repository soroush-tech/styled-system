import { compare } from './inputs'
import * as local from '../dist/space.cjs'

const previous = await import('../.bench-baseline/dist/space.cjs').catch(() => undefined)

export default compare('space', 'CommonJS', local, previous)
