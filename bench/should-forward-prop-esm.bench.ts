import { compare } from './inputs'
import * as local from '../dist/should-forward-prop.mjs'

const previous = await import('../.bench-baseline/dist/should-forward-prop.mjs').catch(
  () => undefined
)

export default compare('should-forward-prop', 'ES module', local, previous)
