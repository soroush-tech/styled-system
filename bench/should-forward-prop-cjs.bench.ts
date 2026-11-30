import { compare } from './inputs'
import * as local from '../dist/should-forward-prop.cjs'

const previous = await import('../.bench-baseline/dist/should-forward-prop.cjs').catch(
  () => undefined
)
const prerelease = await import('../.bench-prerelease/dist/should-forward-prop.cjs').catch(
  () => undefined
)

export default compare('should-forward-prop', 'CommonJS', local, previous, prerelease)
