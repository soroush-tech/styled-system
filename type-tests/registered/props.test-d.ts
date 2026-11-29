import type {
  BorderProps,
  ColorProps,
  LayoutProps,
  PositionProps,
  ResponsiveValue,
  ShadowProps,
  SpaceProps,
  Theme,
  TypographyProps,
} from '@soroush.tech/styled-system'
import './register'

declare function accept<P>(props: P): void

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
declare function assertTrue<T extends true>(): T

// The default (6.x) is the wide mode: a key and a raw value are both accepted.
accept<SpaceProps>({ p: 'huge', m: 'sm', mx: 'md', gap: 'sm' })
accept<SpaceProps>({ p: '17px', m: 3, mx: 'hug', gap: '1rem' })
accept<SpaceProps>({ p: ['sm', null, '2px'], m: { _: 'sm', md: '-4px' } })
accept<SpaceProps>({ m: '-sm', mt: 'auto', pb: 'inherit' })
accept<LayoutProps>({ width: 'sidebar', height: '12.5rem', minWidth: 320, maxWidth: 'sidebr' })
accept<TypographyProps>({ fontSize: 1, fontWeight: 700, lineHeight: 1.5, letterSpacing: '0.1em' })
accept<TypographyProps>({ fontSize: '14px', textDecorationColor: 'red' })
accept<ColorProps>({ color: 'primary', bg: 'red', backgroundColor: '#fff' })
accept<BorderProps>({ borderRadius: 'round', borderTopLeftRadius: '4px', border: '1px solid red' })
accept<BorderProps>({ borderColor: 'primary', borderLeftColor: 'red' })
accept<PositionProps>({ top: 'sm', left: '10px', right: 'auto', zIndex: 5 })
accept<ShadowProps>({ boxShadow: 'raised', textShadow: '0 0 2px #000' })

// The breakpoints are checked in every mode: the mode is about values.
// @ts-expect-error an unknown breakpoint
accept<SpaceProps>({ p: { xl: 'sm' } })
// @ts-expect-error an unknown container query key
accept<SpaceProps>({ p: { cqXl: 'sm' } })
// @ts-expect-error a prop that no props interface has
accept<SpaceProps>({ nope: 'sm' })
// @ts-expect-error not a position
accept<PositionProps>({ position: 'abs' })

// The keys stay listed first: they are members of the union of their own, not absorbed by the raw
// values, and that is what an editor lists. `Listed` keeps the literal members of a union.
type Listed<T> = T extends string ? (string extends T ? never : T) : never
type SpaceListed = Listed<SpaceProps['p']>
assertTrue<
  Equal<Extract<SpaceListed, 'sm' | 'md' | 'huge' | 'inherit'>, 'sm' | 'md' | 'huge' | 'inherit'>
>()
assertTrue<Equal<Extract<Listed<ColorProps['color']>, 'primary' | 'white'>, 'primary' | 'white'>>()

// An explicit theme still reads its own scales, and the second type argument still widens.
interface CustomTheme {
  space: { tiny: string }
}
accept<SpaceProps<CustomTheme>>({ p: 'tiny' })
accept<SpaceProps<Theme, string | number>>({ p: '17px', m: 3 })
accept<{ p: ResponsiveValue<string> }>({ p: { md: 'x' } })
