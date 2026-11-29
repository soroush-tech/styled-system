# TypeScript

`@soroush.tech/styled-system` ships its own first-class types - it **replaces
`@types/styled-system`**, and the public type surface matches `@types/styled-system@5.1.25`
so existing typed code keeps compiling.

## Typing component props

Every style function has a matching prop interface. Compose the ones you use into your
component's props. Each interface is generic over your `Theme`, so prop values are
**scale-aware** - they resolve to keys of the relevant theme scale.

```tsx
import { styled } from '@umber-style/react'
import {
  space,
  color,
  typography,
  type SpaceProps,
  type ColorProps,
  type TypographyProps,
  type Theme,
} from '@soroush.tech/styled-system'

const theme = {
  space: [0, 4, 8, 16, 32, 64],
  fontSizes: [12, 14, 16, 24, 32],
  colors: { primary: '#0077cc', white: '#fff' },
} satisfies Theme

type AppTheme = typeof theme

type BoxProps = SpaceProps<AppTheme> & ColorProps<AppTheme> & TypographyProps<AppTheme>

const Box = styled('div')<BoxProps>(space, color, typography)

// `m` → space index, `bg`/`color` → colors keys, `fontSize` → fontSizes index.
// `bg="green"` would be a compile error - green isn't in the theme's colors.
;<Box m={2} bg="primary" color="white" fontSize={3} />
```

## How scale-awareness works

`SpaceProps<ThemeType, TVal = ThemeValue<'space', ThemeType>>` derives the value type
`TVal` from the theme via the `ThemeValue` helper:

- array scale (`space: [...]`) → the value type is `number` (an index)
- object scale (`colors: { primary, ... }`) → the value type is the key union

The seven scale-bound groups mirror `@types/styled-system`: `space` (`SpaceProps`,
`MarginProps`, `PaddingProps`), `colors` (`ColorProps`, `BorderProps.borderColor`),
`fontSizes`/`fontWeights`/`lineHeights` (`TypographyProps`), and `radii`
(`BorderProps.borderRadius`). Everything else is typed as the corresponding CSS property.

Prop interfaces exported: `SpaceProps`, `MarginProps`, `PaddingProps`, `LayoutProps`,
`TypographyProps`, `FlexboxProps`, `PositionProps`, `ColorProps`, `BorderProps`,
`BackgroundProps`, `GridProps`, `ShadowProps`, plus the foundation types `Theme`,
`BaseTheme`, `RequiredTheme`, `Register`, `ResponsiveValue`, `ThemeValue`, `ThemeScale`, `CssScale`,
`CssWideKeyword`, `ObjectOrArray`, `TLengthStyledSystem`.

## Registering themes

An app can tell the types its themes once, and every props interface without a type argument
(`SpaceProps`, `LayoutProps`, ...) then reads them. Nothing is registered by default, and then
the props keep the loose types above.

```ts
// theme.ts
export const themes = {
  light: { breakpoints: { sm: '40em', md: '64em' }, space: { sm: '4px', md: '8px', huge: '64px' } },
  dark: { breakpoints: { sm: '40em', md: '64em' }, space: { sm: '4px', md: '8px', huge: '64px' } },
}

declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
  }
}
```

`Theme` is then the shape that all registered themes share (the keys they have in common, with
the union of their values); with no themes registered it is `BaseTheme`, the shape described
above. A library registers for its apps by extending its own register:

```ts
// in the library, which depends on @soroush.tech/styled-system
declare module '@soroush.tech/styled-system' {
  interface Register extends LibraryRegister {}
}
```

The library's `.d.ts` names the types, never inlines them, so the app's registration decides what
they mean in the app's program. `SpaceProps<MyTheme>` still works: the props read the scales of
`MyTheme`.

## Strict values

Once themes are registered, the value of a prop on a scale that the themes have is checked:

- a named scale (`space: { sm, md, huge }`) takes its keys: `p="huge"`; `p="hug"` and `p="17px"`
  are errors;
- a list scale (`fontSizes: [...]`) takes its indexes (any number);
- a responsive object takes the registered breakpoint names, their `cq<Name>` forms and `_`, the
  base: `p={{ _: 'sm', md: 'huge' }}`; an unknown breakpoint is an error. A responsive list maps
  by position, and each item is checked;
- every prop takes the CSS-wide keywords `inherit`, `initial`, `unset` and `revert`;
- margins (`m`, `mt`, `mx`, ... and `margin*`) also take `-<key>` of a named scale (`m="-sm"`),
  negative indexes of a list scale, and `auto`;
- the insets (`top`, `right`, `bottom`, `left`) take `auto`.

Sizes are the exception. `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight` and
`size` take the keys of `sizes`, and also any number, a number with a unit (`'12.5rem'`,
`'100%'`, `'50vh'`), a `calc()`, `min()`, `max()`, `clamp()`, `var()` or `env()` string, and the
sizing keywords (`auto`, `none`, `min-content`, `max-content`, `fit-content`, `stretch`). A name
that is not a key and not a length (`width="sidebr"`) is an error.

The strict scales are `space` (margins, paddings, gaps, the grid gaps and the insets), `sizes`,
`colors` (also the border and text decoration colors), `fontSizes`, `fontWeights`, `lineHeights`,
`letterSpacings`, `fonts`, `borders` (`border`, `borderTop`, ...), `borderStyles`, `borderWidths`,
`radii`, `shadows` and `zIndices`. A scale that the registered themes do not have keeps its CSS
value type, so a theme with no `shadows` still takes any `boxShadow`. A scale that the registered
themes have is read from the themes as they are: a key that only some of them have is accepted.

Not read: a dotted path into a nested scale (`color="gray.100"`) is not a key and is an error
here; the run time resolves it. Use the escape hatch.

### The escape hatch

The second type argument replaces the value type of a props interface, and it widens on purpose:

```ts
type LooseBoxProps = SpaceProps<Theme, string | number> // p="17px", m={3}, ...
```

For one prop, intersect or widen it where it is declared:
`Omit<SpaceProps, 'p'> & { p?: ResponsiveValue<string | number> }`.

## Custom style functions are typed too

`system()` / `createParser()` / `compose()` return a `Parser` - a callable that drops
straight into the `styled()` of a CSS-in-JS library such as UmberStyle as a style function. Its call
signature is currently loosened to `(...args: any[]): any` to match the original
`@styled-system` `styleFn`, so the style functions stay permissive interpolations on any
host element. A stricter `<P extends { theme?: unknown }>(props: P) => CSSObject`
signature is planned for a future major.

## Drop-in for existing `styled-system` + `@types/styled-system`

Swap via a package-manager alias - no code or type changes:

```jsonc
"dependencies": {
  "styled-system": "npm:@soroush.tech/styled-system@^5"
}
```

A runnable, `tsc`-verified example lives in
[`styled-system/typescript`](https://github.com/soroush-tech/examples/tree/main/styled-system/typescript).
