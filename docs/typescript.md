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
`BaseTheme`, `RequiredTheme`, `Register`, `ValueMode`, `ValueModes`, `ResponsiveValue`, `ThemeValue`, `ThemeScale`, `CssScale`,
`CssWideKeyword`, `ObjectOrArray`, `TLengthStyledSystem`.

## Registering themes

An app can tell the types its themes once, and every props interface without a type argument
(`SpaceProps`, `LayoutProps`, ...) then reads them. Nothing is registered by default, and then
the props keep the loose types above. Registering alone rejects nothing that works at run time:
the default mode is `'wide'` (see [value modes](#value-modes-wide-and-strict)).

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

## Value modes: wide and strict

Once themes are registered, a prop on a scale that the themes have takes its keys, and the mode
`values` says whether it also takes the CSS values of its kind:

- `'wide'` (the default): the keys and any CSS value, so registering never rejects a value that
  works at run time. The keys are still listed first in the editor's suggestions.
- `'strict'`: the keys only (the rules below). A typo of a key and a raw value are errors.

> **Coming in 7.0: the default becomes `'strict'`.** In 6.x the default is `'wide'`. The types
> cannot warn when the mode is left unset, so opt in now to find the raw values that 7.0 will reject
> (`values: 'strict'`), or write `values: 'wide'` to say that you want them to stay accepted. Only
> the types change, never what runs.

```ts
declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
    values: 'strict' // every scale
    // or a record: a scale left out takes the default
    // values: { space: 'strict', colors: 'strict', sizes: 'wide' }
  }
}
```

The scales of a record are the names of the theme's scales (`space`, `sizes`, `colors`, `fontSizes`,
`fontWeights`, `lineHeights`, `letterSpacings`, `fonts`, `borders`, `borderStyles`, `borderWidths`,
`radii`, `shadows`, `zIndices`). The mode is read in the app's program, like the themes, and the
declarations of a library name it without fixing it. With no `themes` registered, `values` is not
read, and the props keep their loose types.

A library sets a default for its apps in its own interface, as `defaultValues`, because an interface
cannot override a member that a merge already set. The app's `values` is read first, scale by
scale, then the library's `defaultValues`, then the default:

```ts
// in the library
export interface LibraryRegister {
  themes: typeof themes
  defaultValues: 'strict' // or a record
}
declare module '@soroush.tech/styled-system' {
  interface Register extends LibraryRegister {}
}

// in an app of the library: strict from the library, except space
declare module '@soroush.tech/styled-system' {
  interface Register {
    values: { space: 'wide' }
  }
}
```

### Strict values

With `values: 'strict'` (or for the scales a record sets to `'strict'`), the value of a prop is
checked:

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

Sizes are the exception: `values: 'strict'` for every scale still lets them take lengths. `width`, `height`, `minWidth`, `maxWidth`, `minHeight`, `maxHeight` and
`size` take the keys of `sizes`, and also any number, a number with a unit (`'12.5rem'`,
`'100%'`, `'50vh'`), a `calc()`, `min()`, `max()`, `clamp()`, `var()` or `env()` string, and the
sizing keywords (`auto`, `none`, `min-content`, `max-content`, `fit-content`, `stretch`). A name
that is not a key and not a length (`width="sidebr"`) is an error. Write `sizes: 'strict'` in a
record to take the lengths away (the keys, the CSS-wide keywords and `auto` stay), and `'wide'` (the
default) to take any CSS size.

The scales that take a mode are `space` (margins, paddings, gaps, the grid gaps and the insets), `sizes`,
`colors` (also the border and text decoration colors), `fontSizes`, `fontWeights`, `lineHeights`,
`letterSpacings`, `fonts`, `borders` (`border`, `borderTop`, ...), `borderStyles`, `borderWidths`,
`radii`, `shadows` and `zIndices`. A scale that the registered themes do not have keeps its CSS
value type, so a theme with no `shadows` still takes any `boxShadow`. A scale that the registered
themes have is read from the themes as they are: a key that only some of them have is accepted.

In the wide mode a prop also takes the CSS values of its kind, so the rules above that reject (an
unknown key, `auto` on a padding, a raw length) do not apply; the breakpoints are checked in every
mode.

Not read: a dotted path into a nested scale (`color="gray.100"`) is not a key and is an error
under `'strict'`; the run time resolves it. Use the escape hatch or the wide mode.

### The escape hatch

The second type argument replaces the value type of a props interface, and it widens on purpose,
in either mode:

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
