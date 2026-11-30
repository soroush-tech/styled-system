import { compare } from './inputs'
import * as local from '../dist/shadow.cjs'

const previous = await import('../.bench-baseline/dist/shadow.cjs').catch(() => undefined)

export default compare('shadow', 'CommonJS', local, previous)
