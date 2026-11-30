import { compare } from './inputs'
import * as local from '../dist/flexbox.mjs'

const previous = await import('../.bench-baseline/dist/flexbox.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/flexbox.mjs').catch(() => undefined)

export default compare('flexbox', 'ES module', local, previous, prerelease)
