import { compare } from './inputs'
import * as local from '../dist/space.mjs'

const previous = await import('../.bench-baseline/dist/space.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/space.mjs').catch(() => undefined)

export default compare('space', 'ES module', local, previous, prerelease)
