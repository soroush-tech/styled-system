import { compare } from './inputs'
import * as local from '../dist/position.mjs'

const previous = await import('../.bench-baseline/dist/position.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/position.mjs').catch(() => undefined)

export default compare('position', 'ES module', local, previous, prerelease)
