import { compare } from './inputs'
import * as local from '../dist/layout.cjs'

const previous = await import('../.bench-baseline/dist/layout.cjs').catch(() => undefined)

export default compare('layout', 'CommonJS', local, previous)
