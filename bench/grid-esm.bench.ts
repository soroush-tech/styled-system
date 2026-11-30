import { compare } from './inputs'
import * as local from '../dist/grid.mjs'

const previous = await import('../.bench-baseline/dist/grid.mjs').catch(() => undefined)

export default compare('grid', 'ES module', local, previous)
