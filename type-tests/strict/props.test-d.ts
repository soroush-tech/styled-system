import type {
  BorderProps,
  ColorProps,
  FlexboxProps,
  GridProps,
  LayoutProps,
  PositionProps,
  ShadowProps,
  SpaceProps,
  Theme,
  TypographyProps,
} from '@soroush.tech/styled-system'
import './register'

declare function accept<P>(props: P): void

// The registered theme is the theme every props interface reads.
accept<SpaceProps>({ p: 'huge', m: 'sm', mx: 'md', gap: 'sm' })
accept<SpaceProps>({ p: ['sm', null, 'huge'] })
accept<SpaceProps>({ p: { _: 'sm', md: 'huge' } })
accept<SpaceProps>({ p: { cqMd: 'huge' } })
accept<SpaceProps>({ p: 'inherit', pt: 'initial', pb: 'unset', pl: 'revert' })

// @ts-expect-error not a key of space
accept<SpaceProps>({ p: 'hug' })
// @ts-expect-error a raw length
accept<SpaceProps>({ p: '17px' })
// @ts-expect-error an object scale takes no index
accept<SpaceProps>({ p: 2 })
// @ts-expect-error padding takes no auto
accept<SpaceProps>({ p: 'auto' })
// @ts-expect-error padding has no negative form
accept<SpaceProps>({ p: '-sm' })
// @ts-expect-error gap has no negative form
accept<SpaceProps>({ gap: '-sm' })
// @ts-expect-error an unknown breakpoint
accept<SpaceProps>({ p: { xl: 'sm' } })
// @ts-expect-error an unknown container query key
accept<SpaceProps>({ p: { cqXl: 'sm' } })
// @ts-expect-error an unknown name in a responsive list
accept<SpaceProps>({ p: ['sm', 'hug'] })
// @ts-expect-error an unknown name in a responsive object
accept<SpaceProps>({ p: { md: 'hug' } })

// Margins take negative names and auto.
accept<SpaceProps>({ m: '-sm', mt: '-huge', mx: 'auto', marginY: '-md', marginLeft: 'auto' })
accept<SpaceProps>({ m: { _: '-sm', md: 'auto' } })
// @ts-expect-error a negative name that is not in the scale
accept<SpaceProps>({ m: '-hug' })
// @ts-expect-error a raw length
accept<SpaceProps>({ mx: '-4px' })

// Sizes: the scale, plus lengths, percentages, numbers and keywords.
accept<LayoutProps>({ width: 'sidebar', maxWidth: 'full', size: 'sidebar', minHeight: 'sidebar' })
accept<LayoutProps>({ width: '100%', height: '12.5rem', minWidth: 320, maxHeight: '50vh' })
accept<LayoutProps>({ width: 'calc(100% - 4px)', minWidth: 'min-content', maxWidth: 'none' })
accept<LayoutProps>({ width: 0.5, size: 'auto', height: 'inherit' })
accept<LayoutProps>({ width: { _: '100%', md: 'sidebar' }, height: ['sidebar', '50%'] })
// @ts-expect-error not a size key and not a length
accept<LayoutProps>({ width: 'sidebr' })
// @ts-expect-error a length needs a unit
accept<LayoutProps>({ height: '12' })
// @ts-expect-error an unknown breakpoint
accept<LayoutProps>({ width: { xl: '100%' } })
// The props without a scale keep their CSS types.
accept<LayoutProps>({ display: 'flex', overflow: 'hidden', aspectRatio: '16 / 9' })

// Typography: fontSizes is a list; the theme has no other typography scale.
accept<TypographyProps>({ fontSize: 1, fontFamily: 'Arial, sans-serif', fontWeight: 700 })
accept<TypographyProps>({ fontSize: [0, 1, 2], lineHeight: 1.5, letterSpacing: '0.1em' })
accept<TypographyProps>({
  fontSize: 'inherit',
  textDecorationColor: 'primary',
  textAlign: 'center',
})
// @ts-expect-error a list scale takes indexes, not names
accept<TypographyProps>({ fontSize: 'large' })
// @ts-expect-error a raw size
accept<TypographyProps>({ fontSize: '14px' })
// @ts-expect-error not a color of the theme
accept<TypographyProps>({ textDecorationColor: 'red' })

// Color
accept<ColorProps>({ color: 'primary', bg: 'white', backgroundColor: 'primary', opacity: 0.5 })
// @ts-expect-error not a color of the theme
accept<ColorProps>({ bg: 'red' })
// @ts-expect-error not a color of the theme
accept<ColorProps>({ color: '#fff' })

// Border: radii, colors and borders are scales; widths and styles are not registered.
accept<BorderProps>({ borderRadius: 'round', borderTopLeftRadius: 'soft', borderColor: 'primary' })
accept<BorderProps>({ border: 'thin', borderTop: 'thin', borderX: 'thin', borderLeft: 'inherit' })
accept<BorderProps>({ borderWidth: 2, borderStyle: 'solid', borderTopWidth: '2px' })
// @ts-expect-error not a radius of the theme
accept<BorderProps>({ borderRadius: 'blob' })
// @ts-expect-error not a radius of the theme
accept<BorderProps>({ borderBottomRightRadius: '4px' })
// @ts-expect-error not a border of the theme
accept<BorderProps>({ border: '1px solid red' })
// @ts-expect-error not a color of the theme
accept<BorderProps>({ borderLeftColor: 'red' })

// Position: the insets read the space scale and take auto; zIndex reads zIndices.
accept<PositionProps>({
  top: 'sm',
  left: 'huge',
  right: 'auto',
  bottom: 'inherit',
  zIndex: 'modal',
})
accept<PositionProps>({ position: 'absolute', top: { _: 'sm', md: 'auto' } })
// @ts-expect-error not a space key
accept<PositionProps>({ top: '10px' })
// @ts-expect-error not a z-index of the theme
accept<PositionProps>({ zIndex: 5 })
// @ts-expect-error not a position
accept<PositionProps>({ position: 'abs' })

// Flexbox has no scales: its CSS types.
accept<FlexboxProps>({ flex: 1, flexBasis: '10px', alignItems: 'center', order: 2 })

// Grid gaps read the space scale; the rest is CSS.
accept<GridProps>({ gridGap: 'sm', gridColumnGap: 'huge', gridRowGap: 'inherit' })
accept<GridProps>({ gridTemplateColumns: 'repeat(2, 1fr)', gridArea: 'a' })
// @ts-expect-error not a space key
accept<GridProps>({ gridGap: '8px' })

// Shadows
accept<ShadowProps>({ boxShadow: 'raised', textShadow: 'raised' })
// @ts-expect-error not a shadow of the theme
accept<ShadowProps>({ boxShadow: '0 0 2px #000' })

// An explicit theme still works, and its scales are read by key.
interface CustomTheme {
  space: { tiny: string }
}
accept<SpaceProps<CustomTheme>>({ p: 'tiny' })
// @ts-expect-error not a key of the explicit theme
accept<SpaceProps<CustomTheme>>({ p: 'huge' })

// The second type argument widens on purpose.
accept<SpaceProps<Theme, string | number>>({ p: '17px', m: 3 })

// `values: 'strict'` is the mode that 7.0 will make the default; sizes keep taking lengths.
// @ts-expect-error a typo of a key
accept<SpaceProps>({ p: 'sml' })
