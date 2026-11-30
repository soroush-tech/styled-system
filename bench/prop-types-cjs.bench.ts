import { compare } from './inputs'
import * as local from '../dist/prop-types.cjs'

const previous = await import('../.bench-baseline/dist/prop-types.cjs').catch(() => undefined)

export default compare('prop-types', 'CommonJS', local, previous)
