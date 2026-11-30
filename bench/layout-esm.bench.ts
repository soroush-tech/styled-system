import { compare } from './inputs'
import * as local from '../dist/layout.mjs'

const previous = await import('../.bench-baseline/dist/layout.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/layout.mjs').catch(() => undefined)

export default compare('layout', 'ES module', local, previous, prerelease)
