import type { BorderProps, ColorProps, SpaceProps } from '@soroush.tech/styled-system'
import type { BoxProps } from '../library/library'
import './register'

declare function accept<P>(props: P): void

// The app's `values` wins over the library's `defaultValues`, scale by scale.
accept<SpaceProps>({ p: '17px', m: 'hug' })
accept<ColorProps>({ bg: 'red' })
// radii is not in the app's record: the library's default, strict, holds.
accept<BorderProps>({ borderRadius: 'round' })
// @ts-expect-error not a radius of the theme
accept<BorderProps>({ borderRadius: '4px' })

// The library's props follow the app's mode too.
accept<BoxProps>({ p: '17px', bg: 'red' })
