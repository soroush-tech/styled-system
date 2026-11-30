import { compare } from './inputs'
import * as local from '../dist/variant.cjs'

const previous = await import('../.bench-baseline/dist/variant.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/variant.cjs').catch(() => undefined)

export default compare('variant', 'CommonJS', local, previous, prerelease)
