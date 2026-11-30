import { compare } from './inputs'
import * as local from '../dist/props.cjs'

const previous = await import('../.bench-baseline/dist/props.cjs').catch(() => undefined)

export default compare('props', 'CommonJS', local, previous)
