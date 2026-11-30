import { compare } from './inputs'
import * as local from '../dist/color.cjs'

const previous = await import('../.bench-baseline/dist/color.cjs').catch(() => undefined)

export default compare('color', 'CommonJS', local, previous)
