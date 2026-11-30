import { compare } from './inputs'
import * as local from '../dist/shadow.mjs'

const previous = await import('../.bench-baseline/dist/shadow.mjs').catch(() => undefined)

export default compare('shadow', 'ES module', local, previous)
