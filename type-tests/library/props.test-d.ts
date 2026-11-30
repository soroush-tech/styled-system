import type { SpaceProps } from '@soroush.tech/styled-system'
import type { BoxProps } from './library'
import './register'

declare function accept<P>(props: P): void

// The library's default is strict, and the app set nothing.
accept<SpaceProps>({ p: 'huge', m: '-sm' })
// @ts-expect-error not a key of space
accept<SpaceProps>({ p: 'hug' })
// @ts-expect-error a raw length
accept<SpaceProps>({ p: '17px' })

// The props of the library read the app's register, not the library's build.
accept<BoxProps>({ p: 'huge', bg: 'primary' })
// @ts-expect-error not a key of space
accept<BoxProps>({ p: 'hug' })
// @ts-expect-error not a color of the theme
accept<BoxProps>({ bg: 'red' })
