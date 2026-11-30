import { compare } from './inputs'
import * as local from '../dist/border.cjs'

const previous = await import('../.bench-baseline/dist/border.cjs').catch(() => undefined)
const prerelease = await import('../.bench-prerelease/dist/border.cjs').catch(() => undefined)

export default compare('border', 'CommonJS', local, previous, prerelease)
