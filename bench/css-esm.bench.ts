import { compare } from './inputs'
import * as local from '../dist/css.mjs'

const previous = await import('../.bench-baseline/dist/css.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/css.mjs').catch(() => undefined)

export default compare('css', 'ES module', local, previous, prerelease)
