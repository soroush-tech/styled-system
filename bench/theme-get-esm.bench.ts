import { compare } from './inputs'
import * as local from '../dist/theme-get.mjs'

const previous = await import('../.bench-baseline/dist/theme-get.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/theme-get.mjs').catch(() => undefined)

export default compare('theme-get', 'ES module', local, previous, prerelease)
