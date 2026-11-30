import { compare } from './inputs'
import * as local from '../dist/typography.mjs'

const previous = await import('../.bench-baseline/dist/typography.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/typography.mjs').catch(() => undefined)

export default compare('typography', 'ES module', local, previous, prerelease)
