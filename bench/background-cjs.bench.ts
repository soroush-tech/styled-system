import { compare } from './inputs'
import * as local from '../dist/background.cjs'

const previous = await import('../.bench-baseline/dist/background.cjs').catch(() => undefined)

export default compare('background', 'CommonJS', local, previous)
