import { compare } from './inputs'
import * as local from '../dist/color.mjs'

const previous = await import('../.bench-baseline/dist/color.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/color.mjs').catch(() => undefined)

export default compare('color', 'ES module', local, previous, prerelease)
