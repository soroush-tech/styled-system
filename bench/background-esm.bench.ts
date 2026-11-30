import { compare } from './inputs'
import * as local from '../dist/background.mjs'

const previous = await import('../.bench-baseline/dist/background.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/background.mjs').catch(() => undefined)

export default compare('background', 'ES module', local, previous, prerelease)
