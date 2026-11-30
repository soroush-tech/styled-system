import { compare } from './inputs'
import * as local from '../dist/variant.mjs'

const previous = await import('../.bench-baseline/dist/variant.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/variant.mjs').catch(() => undefined)

export default compare('variant', 'ES module', local, previous, prerelease)
