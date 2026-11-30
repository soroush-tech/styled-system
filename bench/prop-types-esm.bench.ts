import { compare } from './inputs'
import * as local from '../dist/prop-types.mjs'

const previous = await import('../.bench-baseline/dist/prop-types.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/prop-types.mjs').catch(() => undefined)

export default compare('prop-types', 'ES module', local, previous, prerelease)
