import type {
  BorderProps,
  ColorProps,
  LayoutProps,
  PositionProps,
  ShadowProps,
  SpaceProps,
  TypographyProps,
} from '@soroush.tech/styled-system'
import './register'

declare function accept<P>(props: P): void

// space is strict, margins and insets included.
accept<SpaceProps>({ p: 'huge', m: '-sm', mx: 'auto', gap: 'inherit' })
accept<PositionProps>({ top: 'sm', right: 'auto' })
// @ts-expect-error not a key of space
accept<SpaceProps>({ p: 'hug' })
// @ts-expect-error a raw length
accept<SpaceProps>({ p: '17px' })
// @ts-expect-error a raw length on an inset
accept<PositionProps>({ top: '10px' })

// colors is strict.
accept<ColorProps>({ color: 'primary', bg: 'white' })
// @ts-expect-error not a color of the theme
accept<ColorProps>({ bg: 'red' })

// sizes written strict for itself: the keys, the CSS-wide keywords and auto, no lengths.
accept<LayoutProps>({ width: 'sidebar', height: 'auto', size: 'inherit' })
// @ts-expect-error a length, which the strict sizes do not take
accept<LayoutProps>({ width: '100%' })
// @ts-expect-error a number, which the strict sizes do not take
accept<LayoutProps>({ minWidth: 320 })
// @ts-expect-error not a size key
accept<LayoutProps>({ width: 'sidebr' })

// radii is wide: its keys and any CSS value.
accept<BorderProps>({ borderRadius: 'round', borderTopLeftRadius: '4px' })

// A scale the record leaves out takes the default, wide.
accept<TypographyProps>({ fontSize: '14px', fontWeight: 'bold' })
accept<ShadowProps>({ boxShadow: '0 0 2px #000' })
accept<BorderProps>({ border: '1px solid red', borderColor: 'primary' })
