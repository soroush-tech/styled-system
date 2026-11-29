import type {
  ColorProps,
  LayoutProps,
  PositionProps,
  ResponsiveValue,
  SpaceProps,
  TypographyProps,
} from '@soroush.tech/styled-system'

declare function accept<P>(props: P): void

// Nothing is registered: the props keep their loose types.
accept<SpaceProps>({ p: 'anything', m: '-4px', mx: 'auto', gap: 3 })
accept<SpaceProps>({ p: { xl: 'sm', _: 2 } })
accept<LayoutProps>({ width: 'anything', height: 12 })
accept<TypographyProps>({ fontSize: 'large', fontWeight: 'bold' })
accept<ColorProps>({ color: 'red', bg: 4 })
accept<PositionProps>({ top: '10px', zIndex: 5 })
accept<{ p: ResponsiveValue<string> }>({ p: { md: 'x' } })

// An explicit theme keeps reading its own scales.
accept<SpaceProps<{ space: { sm: string } }>>({ p: 'sm' })
// @ts-expect-error not a key of the explicit theme
accept<SpaceProps<{ space: { sm: string } }>>({ p: 'huge' })
accept<SpaceProps<{ space: [number, number] }>>({ p: 1 })
accept<SpaceProps<{ space: [number, number] }, string | number>>({ p: '1px' })
