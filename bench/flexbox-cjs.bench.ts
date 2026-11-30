import { compare } from './inputs'
import * as local from '../dist/flexbox.cjs'

const previous = await import('../.bench-baseline/dist/flexbox.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/flexbox.cjs').catch(() => undefined)

export default compare('flexbox', 'CommonJS', local, previous, prerelease)
