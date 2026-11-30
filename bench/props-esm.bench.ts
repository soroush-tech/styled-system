import { compare } from './inputs'
import * as local from '../dist/props.mjs'

const previous = await import('../.bench-baseline/dist/props.mjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/props.mjs').catch(() => undefined)

export default compare('props', 'ES module', local, previous, prerelease)
