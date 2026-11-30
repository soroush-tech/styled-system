import { compare } from './inputs'
import * as local from '../dist/css.cjs'

const previous = await import('../.bench-baseline/dist/css.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/css.cjs').catch(() => undefined)

export default compare('css', 'CommonJS', local, previous, prerelease)
