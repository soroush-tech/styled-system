import { compare } from './inputs'
import * as local from '../dist/core.cjs'

const previous = await import('../.bench-baseline/dist/core.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/core.cjs').catch(() => undefined)

export default compare('core-parsers', 'CommonJS', local, previous, prerelease)
