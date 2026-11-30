import { compare } from './inputs'
import * as local from '../dist/grid.cjs'

const previous = await import('../.bench-baseline/dist/grid.cjs').catch(() => undefined)

export default compare('grid', 'CommonJS', local, previous)
