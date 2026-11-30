import { compare } from './inputs'
import * as local from '../dist/typography.cjs'

const previous = await import('../.bench-baseline/dist/typography.cjs').catch(() => undefined)

export default compare('typography', 'CommonJS', local, previous)
