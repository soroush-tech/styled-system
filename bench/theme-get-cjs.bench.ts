import { compare } from './inputs'
import * as local from '../dist/theme-get.cjs'

const previous = await import('../.bench-baseline/dist/theme-get.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/theme-get.cjs').catch(() => undefined)

export default compare('theme-get', 'CommonJS', local, previous, prerelease)
