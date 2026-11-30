import { compare } from './inputs'
import * as local from '../dist/border.mjs'

const previous = await import('../.bench-baseline/dist/border.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/border.mjs').catch(() => undefined)

export default compare('border', 'ES module', local, previous, prerelease)
