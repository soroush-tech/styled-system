// First-class TypeScript types - the public surface that replaces @types/styled-system.
// Foundation types (Theme, ResponsiveValue, ThemeValue, ObjectOrArray) and the
// generic, theme-scale-aware prop interfaces mirror @types/styled-system@5.1.25 so this
// package is a drop-in replacement - including upstream's deliberately loose `any` on the
// props-facing surface, so consumers hit no strict-type friction.
//
// Structure mirrors upstream: one atomic interface per CSS property, with each grouped
// interface composing them via `extends`. Consumers can import either the group
// (`LayoutProps`) or a single property (`WidthProps`), from the main entry or the
// matching subpath. Three intentional widenings over upstream are preserved:
// `boxShadow`/`textShadow` and `fontWeight` additionally accept `string` theme keys.
// Two props are additions rather than widenings - upstream has neither: `gap`/`rowGap`/
// `columnGap` on `SpaceProps` (upstream only grid-prefixed them) and `aspectRatio` on
// `LayoutProps` (upstream's last release predates the CSS property).
import type * as CSS from 'csstype'

export type ObjectOrArray<T, K extends keyof any = keyof any> =
  | readonly T[]
  | Record<K, T | Record<K, T> | readonly T[]>

export type Scale = ObjectOrArray<number | string>

export type TLengthStyledSystem = string | number

export interface BaseTheme<TLength = TLengthStyledSystem> {
  /** Sizes by name or position; a scale may also carry helper methods, which are not breakpoints. */
  breakpoints?: ObjectOrArray<number | string | symbol> | Record<string, unknown>
  mediaQueries?: { [size: string]: string }
  space?: ObjectOrArray<CSS.Property.Margin<number | string>>
  fontSizes?: ObjectOrArray<CSS.Property.FontSize<number>>
  colors?: ObjectOrArray<CSS.Property.Color>
  fonts?: ObjectOrArray<CSS.Property.FontFamily>
  fontWeights?: ObjectOrArray<CSS.Property.FontWeight>
  lineHeights?: ObjectOrArray<CSS.Property.LineHeight<TLength>>
  letterSpacings?: ObjectOrArray<CSS.Property.LetterSpacing<TLength>>
  sizes?: ObjectOrArray<CSS.Property.Height<object> | CSS.Property.Width<object>>
  borders?: ObjectOrArray<CSS.Property.Border<object>>
  borderStyles?: ObjectOrArray<CSS.Property.Border<object>>
  borderWidths?: ObjectOrArray<CSS.Property.BorderWidth<TLength>>
  radii?: ObjectOrArray<CSS.Property.BorderRadius<TLength>>
  shadows?: ObjectOrArray<CSS.Property.BoxShadow>
  zIndices?: ObjectOrArray<CSS.Property.ZIndex>
  buttons?: ObjectOrArray<CSS.StandardProperties>
  colorStyles?: ObjectOrArray<CSS.StandardProperties>
  textStyles?: ObjectOrArray<CSS.StandardProperties>
}

/**
 * The registry of an app: the one place that names its themes and how strict their values are. An
 * app fills it once, with a record of its themes - `declare module '@soroush.tech/styled-system' {
 * interface Register { themes: typeof themes } }` - and a library does it for its apps with
 * `interface Register extends LibraryRegister {}`. It has no members of its own (the optional one
 * only keeps it from being empty). Once `themes` is there, the style props take their values from
 * the registered scales.
 *
 * Members an app or a library may add, none of them declared here (a merge cannot repeat a
 * member with another type):
 *
 * - `themes`: a record of the app's themes.
 * - `values`: how strict the values are, `'strict'` or `'wide'` for every scale, or a record of
 *   scale names to either (`{ space: 'strict', sizes: 'wide' }`). **The default is `'wide'` in
 *   6.x and becomes `'strict'` in 7.0**: set `values: 'strict'` now to opt in, or `values: 'wide'`
 *   to keep what 6.x does. See {@link ValueMode}.
 * - `defaultValues`: the same, but the default that a library sets for its apps in its own
 *   interface (the one `Register` extends); the app's `values` wins over it.
 */
export interface Register {
  readonly _register?: never
}

/**
 * How strict the values of a scale are once themes are registered.
 *
 * - `'strict'`: the scale's keys (a list's indexes), the CSS-wide keywords, and for margins `-<key>`
 *   and `auto`, for the insets `auto`, for sizes lengths, percentages and sizing keywords.
 * - `'wide'`: all of that and the CSS values of the prop's kind, the keys still first in the
 *   editor's suggestions.
 *
 * Set it in `Register`: `values: 'strict'`, or `values: { space: 'strict', colors: 'wide' }` (a scale
 * left out takes the library's `defaultValues`, then the default).
 *
 * **The default is `'wide'` in 6.x and will be `'strict'` in 7.0.** Add `values: 'strict'` to
 * `Register` now to opt in and find the raw values that the types will reject, or `values: 'wide'`
 * to say that you want them to stay accepted. Only the types change; nothing runs differently.
 */
export type ValueMode = 'strict' | 'wide'

/** The scales that take a mode of their own in `Register`'s `values`. */
export type ValueModes = { [K in keyof BaseTheme]?: ValueMode }

/** Whether an app registered its themes; the style props read the registered scales only then. */
type IsRegistered = Register extends { themes: unknown } ? true : false

/**
 * The shape that every registered theme has: its keys, each with the union of the themes' values.
 * The mapped type reads the themes through an indexed access, not a type parameter, so it does not
 * distribute over the union of the themes.
 */
type SharedTheme<Themes> = { [K in keyof Themes[keyof Themes]]: Themes[keyof Themes][K] }

type ThemeOfRegister<TLength = TLengthStyledSystem> = Register extends { themes: infer Themes }
  ? SharedTheme<Themes>
  : BaseTheme<TLength>

/**
 * The theme of an app: the shape of its registered themes, or the `BaseTheme` when none is.
 * Every props interface without a type argument reads it.
 */
// oxlint-disable-next-line typescript/no-empty-object-type
export interface Theme<TLength = TLengthStyledSystem> extends ThemeOfRegister<TLength> {}

export type RequiredTheme = Required<Theme>

export type ThemeValue<K extends keyof ThemeType, ThemeType, TVal = any> =
  NonNullable<ThemeType[K]> extends readonly TVal[]
    ? number
    : NonNullable<ThemeType[K]> extends Record<infer E, TVal>
      ? E
      : NonNullable<ThemeType[K]> extends ObjectOrArray<infer F>
        ? F
        : never

// The keys of a scale that hold sizes - methods such as `up` are not breakpoints.
type SizeKeys<Scale> = Scale extends readonly unknown[]
  ? never
  : {
      [K in keyof Scale]: Scale[K] extends (...args: never[]) => unknown ? never : K
    }[keyof Scale] &
      string

/** The theme's breakpoint names (array indexes for a list scale). */
export type BreakpointName<ThemeType extends BaseTheme = RequiredTheme> =
  | SizeKeys<NonNullable<ThemeType['breakpoints']>>
  | number

/** The keywords that every CSS property takes. */
export type CssWideKeyword = 'inherit' | 'initial' | 'unset' | 'revert'

// The keys of a scale: its indexes for a list, its names for an object.
type ScaleKey<S> = S extends readonly unknown[] ? number : Extract<keyof S, string | number>

// The names of a breakpoint scale (the indexes of a list), not its helper methods.
type BreakpointKey<B> = B extends readonly unknown[] ? number : SizeKeys<B>

// The `-<key>` of every name of a scale; a list takes negative indexes, which `number` covers.
type NegativeKey<S> = S extends readonly unknown[] ? never : `-${ScaleKey<S>}`

// `string & Record<never, never>` and the number twin keep the literal members of a union listed in
// an editor, where `string` and `number` would absorb them. They are written out, because
// `T & Record<never, never>` on a type parameter reduces to `T`.
type OpenString = string & Record<never, never>
type OpenNumber = number & Record<never, never>

// `T` with its plain `string` and `number` made open; every literal member stays as it is.
type Open<T> = T extends string
  ? string extends T
    ? OpenString
    : T
  : T extends number
    ? number extends T
      ? OpenNumber
      : T
    : T

// The CSS values that a scale of the base theme holds: the items of its list, the values of its names.
type ScaleRaw<S> = S extends readonly (infer Item)[]
  ? Item
  : S extends Record<keyof any, infer Value>
    ? Exclude<Value, object>
    : never

// The mode that one member of `Register` (`values` or `defaultValues`) gives to a scale, as
// `[mode, written for this scale alone]`; never when it gives none.
type ModeOfMember<Value, K> = [Value] extends [ValueMode]
  ? [Value, false]
  : K extends keyof Value
    ? Value[K] extends ValueMode
      ? [Value[K], true]
      : never
    : never

type ModeOfRegister<Member extends string, K> = Register extends { [P in Member]: infer Value }
  ? ModeOfMember<Value, K>
  : never

// The mode of a scale: the app's `values`, then the library's `defaultValues`, then 'wide' (the
// default of 6.x, 'strict' from 7.0).
type ModeOfScale<K> = [ModeOfRegister<'values', K>] extends [never]
  ? [ModeOfRegister<'defaultValues', K>] extends [never]
    ? ['wide', false]
    : ModeOfRegister<'defaultValues', K>
  : ModeOfRegister<'values', K>

// The value of a scale-bound prop once themes are registered, where the registered theme has the
// scale: its keys, the CSS-wide keywords and `Extra`, and in the wide mode `Raw`, the CSS values
// of the prop's kind, too (made open, so that editors list the keys first). Elsewhere `Today`:
// the value when nothing is registered, and `Loose` where the registered theme lacks the scale.
type ScaleValue<
  K extends keyof BaseTheme,
  ThemeType extends BaseTheme,
  Today,
  Loose,
  Extra = never,
  Raw = Loose,
> = IsRegistered extends true
  ? K extends keyof ThemeType
    ? ModeOfScale<K> extends ['wide', boolean]
      ? ScaleKey<NonNullable<ThemeType[K]>> | CssWideKeyword | Extra | Open<Raw>
      : ScaleKey<NonNullable<ThemeType[K]>> | CssWideKeyword | Extra
    : Loose
  : Today

/** The value of a prop on a theme scale that `ThemeValue` reads: a key of the scale once themes are registered (and the CSS values too in the wide mode). */
export type ThemeScale<
  K extends keyof BaseTheme,
  ThemeType extends BaseTheme,
  Extra = never,
> = ScaleValue<
  K,
  ThemeType,
  ThemeValue<K, ThemeType>,
  ThemeValue<K, Required<BaseTheme>>,
  Extra,
  ScaleRaw<NonNullable<BaseTheme[K]>>
>

/** The value of a prop on a theme scale whose CSS value is `Css`: a key of the scale once themes are registered (and `Css` too in the wide mode). */
export type CssScale<
  K extends keyof BaseTheme,
  ThemeType extends BaseTheme,
  Css,
  Extra = never,
> = ScaleValue<K, ThemeType, Css, Css, Extra>

// What a margin takes beyond the scale: `auto` and `-<key>`, added to `TVal`.
type MarginExtra<ThemeType extends BaseTheme, TVal = never> = IsRegistered extends true
  ? TVal | 'auto' | NegativeKey<NonNullable<ThemeType['space']>>
  : TVal

// A size beyond the scale: a number, a length or percentage, a sizing keyword or a CSS function.
type SizeUnit =
  | '%'
  | 'px'
  | 'em'
  | 'rem'
  | 'ex'
  | 'ch'
  | 'cm'
  | 'mm'
  | 'in'
  | 'pt'
  | 'pc'
  | `${'' | 's' | 'l' | 'd'}v${'w' | 'h' | 'i' | 'b' | 'min' | 'max'}`
  | `cq${'w' | 'h' | 'i' | 'b' | 'min' | 'max'}`
type SizeValue =
  | number
  | `${number}${SizeUnit}`
  | `${'calc' | 'min' | 'max' | 'clamp' | 'var' | 'env' | 'fit-content'}(${string})`
  | 'auto'
  | 'none'
  | 'min-content'
  | 'max-content'
  | 'fit-content'
  | 'stretch'

// A size prop: the scale's keys, plus any length, percentage or number, once themes are registered.
// A mode written for `sizes` alone as 'strict' takes the lengths away and keeps `auto`.
type SizeScale<ThemeType extends BaseTheme, Css> = CssScale<
  'sizes',
  ThemeType,
  Css,
  ModeOfScale<'sizes'> extends ['strict', true] ? 'auto' : SizeValue
>

// The theme's breakpoints; the base theme's where a registered theme has none.
type BreakpointScale<ThemeType extends BaseTheme> = IsRegistered extends true
  ? 'breakpoints' extends keyof ThemeType
    ? NonNullable<ThemeType['breakpoints']>
    : NonNullable<Required<BaseTheme>['breakpoints']>
  : NonNullable<ThemeType['breakpoints']>

// The keys of a responsive object: once themes are registered, their breakpoint names and `_`.
type ResponsiveKey<ThemeType extends BaseTheme> = IsRegistered extends true
  ? 'breakpoints' extends keyof ThemeType
    ? BreakpointKey<BreakpointScale<ThemeType>> | '_'
    : BreakpointName<Required<BaseTheme>>
  : BreakpointName<ThemeType>

/**
 * A responsive value: one value; an array mapped by position onto the breakpoints,
 * mobile-first (`null` skips one); or an object keyed by breakpoint name, each from that
 * size up, plus `cq<Name>` keys for the same sizes as container queries. Once themes are
 * registered the names are the registered ones, and `_` is the base.
 */
export type ResponsiveValue<T, ThemeType extends BaseTheme = RequiredTheme> =
  | T
  | null
  | Array<T | null>
  | ({ [key in ResponsiveKey<ThemeType>]?: T } & {
      [key in `cq${Capitalize<SizeKeys<BreakpointScale<ThemeType>>>}`]?: T
    })

// ---------------------------------------------------------------------------
// space
// ---------------------------------------------------------------------------

export interface MarginProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType, MarginExtra<ThemeType>>,
> {
  m?: ResponsiveValue<TVal, ThemeType>
  margin?: ResponsiveValue<TVal, ThemeType>
  mt?: ResponsiveValue<TVal, ThemeType>
  marginTop?: ResponsiveValue<TVal, ThemeType>
  mr?: ResponsiveValue<TVal, ThemeType>
  marginRight?: ResponsiveValue<TVal, ThemeType>
  mb?: ResponsiveValue<TVal, ThemeType>
  marginBottom?: ResponsiveValue<TVal, ThemeType>
  ml?: ResponsiveValue<TVal, ThemeType>
  marginLeft?: ResponsiveValue<TVal, ThemeType>
  mx?: ResponsiveValue<TVal, ThemeType>
  marginX?: ResponsiveValue<TVal, ThemeType>
  my?: ResponsiveValue<TVal, ThemeType>
  marginY?: ResponsiveValue<TVal, ThemeType>
}

export interface PaddingProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType>,
> {
  p?: ResponsiveValue<TVal, ThemeType>
  padding?: ResponsiveValue<TVal, ThemeType>
  pt?: ResponsiveValue<TVal, ThemeType>
  paddingTop?: ResponsiveValue<TVal, ThemeType>
  pr?: ResponsiveValue<TVal, ThemeType>
  paddingRight?: ResponsiveValue<TVal, ThemeType>
  pb?: ResponsiveValue<TVal, ThemeType>
  paddingBottom?: ResponsiveValue<TVal, ThemeType>
  pl?: ResponsiveValue<TVal, ThemeType>
  paddingLeft?: ResponsiveValue<TVal, ThemeType>
  px?: ResponsiveValue<TVal, ThemeType>
  paddingX?: ResponsiveValue<TVal, ThemeType>
  py?: ResponsiveValue<TVal, ThemeType>
  paddingY?: ResponsiveValue<TVal, ThemeType>
}

/** Not in upstream styled-system - it only ever scaled the grid-prefixed gaps. */
export interface GapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType>,
> {
  gap?: ResponsiveValue<TVal, ThemeType>
}

/** Not in upstream styled-system - it only ever scaled the grid-prefixed gaps. */
export interface RowGapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType>,
> {
  rowGap?: ResponsiveValue<TVal, ThemeType>
}

/** Not in upstream styled-system - it only ever scaled the grid-prefixed gaps. */
export interface ColumnGapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType>,
> {
  columnGap?: ResponsiveValue<TVal, ThemeType>
}

export interface SpaceProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'space', ThemeType>,
>
  extends
    MarginProps<ThemeType, MarginExtra<ThemeType, TVal>>,
    PaddingProps<ThemeType, TVal>,
    GapProps<ThemeType, TVal>,
    RowGapProps<ThemeType, TVal>,
    ColumnGapProps<ThemeType, TVal> {}

// ---------------------------------------------------------------------------
// layout
// ---------------------------------------------------------------------------

export interface WidthProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.Width<TLengthStyledSystem>>,
> {
  width?: ResponsiveValue<TVal, ThemeType>
}

export interface HeightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.Height<TLengthStyledSystem>>,
> {
  height?: ResponsiveValue<TVal, ThemeType>
}

export interface MinWidthProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.MinWidth<TLengthStyledSystem>>,
> {
  minWidth?: ResponsiveValue<TVal, ThemeType>
}

export interface MinHeightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.MinHeight<TLengthStyledSystem>>,
> {
  minHeight?: ResponsiveValue<TVal, ThemeType>
}

export interface MaxWidthProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.MaxWidth<TLengthStyledSystem>>,
> {
  maxWidth?: ResponsiveValue<TVal, ThemeType>
}

export interface MaxHeightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.MaxHeight<TLengthStyledSystem>>,
> {
  maxHeight?: ResponsiveValue<TVal, ThemeType>
}

export interface SizeProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = SizeScale<ThemeType, CSS.Property.Height<TLengthStyledSystem>>,
> {
  size?: ResponsiveValue<TVal, ThemeType>
}

export interface DisplayProps<ThemeType extends BaseTheme = RequiredTheme> {
  display?: ResponsiveValue<CSS.Property.Display, ThemeType>
}

export interface OverflowProps<ThemeType extends BaseTheme = RequiredTheme> {
  overflow?: ResponsiveValue<CSS.Property.Overflow, ThemeType>
  overflowX?: ResponsiveValue<CSS.Property.OverflowX, ThemeType>
  overflowY?: ResponsiveValue<CSS.Property.OverflowY, ThemeType>
}

export interface VerticalAlignProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.VerticalAlign<TLengthStyledSystem>,
> {
  verticalAlign?: ResponsiveValue<TVal, ThemeType>
}

/** Not in upstream styled-system - its last release predates CSS `aspect-ratio`. */
export interface AspectRatioProps<ThemeType extends BaseTheme = RequiredTheme> {
  aspectRatio?: ResponsiveValue<CSS.Property.AspectRatio, ThemeType>
}

/** Not in upstream styled-system: makes the element a query container. */
export interface ContainerProps<ThemeType extends BaseTheme = RequiredTheme> {
  containerType?: ResponsiveValue<CSS.Property.ContainerType, ThemeType>
  containerName?: ResponsiveValue<CSS.Property.ContainerName, ThemeType>
}

export interface LayoutProps<ThemeType extends BaseTheme = RequiredTheme>
  extends
    WidthProps<ThemeType>,
    HeightProps<ThemeType>,
    MinWidthProps<ThemeType>,
    MinHeightProps<ThemeType>,
    MaxWidthProps<ThemeType>,
    MaxHeightProps<ThemeType>,
    DisplayProps<ThemeType>,
    VerticalAlignProps<ThemeType>,
    AspectRatioProps<ThemeType>,
    ContainerProps<ThemeType>,
    SizeProps<ThemeType>,
    OverflowProps<ThemeType> {}

// ---------------------------------------------------------------------------
// typography
// ---------------------------------------------------------------------------

export interface FontFamilyProps<ThemeType extends BaseTheme = RequiredTheme> {
  fontFamily?: ResponsiveValue<CssScale<'fonts', ThemeType, CSS.Property.FontFamily>, ThemeType>
}

export interface FontSizeProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'fontSizes', ThemeType>,
> {
  fontSize?: ResponsiveValue<TVal, ThemeType>
}

// `string | number` so it resolves against both object-keyed and array-indexed
// theme.fontWeights scales, plus raw CSS font-weight values (e.g. `700`, `'bold'`).
export interface FontWeightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'fontWeights', ThemeType, ThemeValue<'fontWeights', ThemeType> | string | number>,
> {
  fontWeight?: ResponsiveValue<TVal, ThemeType>
}

export interface LineHeightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'lineHeights', ThemeType>,
> {
  lineHeight?: ResponsiveValue<TVal, ThemeType>
}

export interface LetterSpacingProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'letterSpacings', ThemeType, CSS.Property.LetterSpacing<TLengthStyledSystem>>,
> {
  letterSpacing?: ResponsiveValue<TVal, ThemeType>
}

export interface FontStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  fontStyle?: ResponsiveValue<CSS.Property.FontStyle, ThemeType>
}

export interface TextAlignProps<ThemeType extends BaseTheme = RequiredTheme> {
  textAlign?: ResponsiveValue<CSS.Property.TextAlign, ThemeType>
}

export interface TextTransformProps<ThemeType extends BaseTheme = RequiredTheme> {
  textTransform?: ResponsiveValue<CSS.Property.TextTransform, ThemeType>
}

export interface TextAlignLastProps<ThemeType extends BaseTheme = RequiredTheme> {
  textAlignLast?: ResponsiveValue<CSS.Property.TextAlignLast, ThemeType>
}

export interface TextDecorationProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.TextDecoration<TLengthStyledSystem>,
> {
  textDecoration?: ResponsiveValue<TVal, ThemeType>
}

export interface TextDecorationLineProps<ThemeType extends BaseTheme = RequiredTheme> {
  textDecorationLine?: ResponsiveValue<CSS.Property.TextDecorationLine, ThemeType>
}

export interface TextDecorationStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  textDecorationStyle?: ResponsiveValue<CSS.Property.TextDecorationStyle, ThemeType>
}

export interface TextDecorationThicknessProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.TextDecorationThickness<TLengthStyledSystem>,
> {
  textDecorationThickness?: ResponsiveValue<TVal, ThemeType>
}

// `textDecorationColor` resolves against the `colors` theme scale, like `borderColor`.
export interface TextDecorationColorProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'colors', ThemeType>,
> {
  textDecorationColor?: ResponsiveValue<TVal, ThemeType>
}

export interface WhiteSpaceProps<ThemeType extends BaseTheme = RequiredTheme> {
  whiteSpace?: ResponsiveValue<CSS.Property.WhiteSpace, ThemeType>
}

export interface TextOverflowProps<ThemeType extends BaseTheme = RequiredTheme> {
  textOverflow?: ResponsiveValue<CSS.Property.TextOverflow, ThemeType>
}

export interface TypographyProps<ThemeType extends BaseTheme = RequiredTheme>
  extends
    FontFamilyProps<ThemeType>,
    FontSizeProps<ThemeType>,
    FontWeightProps<ThemeType>,
    LineHeightProps<ThemeType>,
    LetterSpacingProps<ThemeType>,
    FontStyleProps<ThemeType>,
    TextAlignProps<ThemeType>,
    TextTransformProps<ThemeType>,
    TextAlignLastProps<ThemeType>,
    TextDecorationProps<ThemeType>,
    TextDecorationLineProps<ThemeType>,
    TextDecorationStyleProps<ThemeType>,
    TextDecorationThicknessProps<ThemeType>,
    TextDecorationColorProps<ThemeType>,
    WhiteSpaceProps<ThemeType>,
    TextOverflowProps<ThemeType> {}

// ---------------------------------------------------------------------------
// flexbox
// ---------------------------------------------------------------------------

export interface AlignItemsProps<ThemeType extends BaseTheme = RequiredTheme> {
  alignItems?: ResponsiveValue<CSS.Property.AlignItems, ThemeType>
}

export interface AlignContentProps<ThemeType extends BaseTheme = RequiredTheme> {
  alignContent?: ResponsiveValue<CSS.Property.AlignContent, ThemeType>
}

export interface JustifyItemsProps<ThemeType extends BaseTheme = RequiredTheme> {
  justifyItems?: ResponsiveValue<CSS.Property.JustifyItems, ThemeType>
}

export interface JustifyContentProps<ThemeType extends BaseTheme = RequiredTheme> {
  justifyContent?: ResponsiveValue<CSS.Property.JustifyContent, ThemeType>
}

export interface FlexWrapProps<ThemeType extends BaseTheme = RequiredTheme> {
  flexWrap?: ResponsiveValue<CSS.Property.FlexWrap, ThemeType>
}

export interface FlexDirectionProps<ThemeType extends BaseTheme = RequiredTheme> {
  flexDirection?: ResponsiveValue<CSS.Property.FlexDirection, ThemeType>
}

export interface FlexProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.Flex<TLengthStyledSystem>,
> {
  flex?: ResponsiveValue<TVal, ThemeType>
}

export interface FlexGrowProps<ThemeType extends BaseTheme = RequiredTheme> {
  flexGrow?: ResponsiveValue<CSS.Property.FlexGrow, ThemeType>
}

export interface FlexShrinkProps<ThemeType extends BaseTheme = RequiredTheme> {
  flexShrink?: ResponsiveValue<CSS.Property.FlexShrink, ThemeType>
}

export interface FlexBasisProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.FlexBasis<TLengthStyledSystem>,
> {
  flexBasis?: ResponsiveValue<TVal, ThemeType>
}

export interface JustifySelfProps<ThemeType extends BaseTheme = RequiredTheme> {
  justifySelf?: ResponsiveValue<CSS.Property.JustifySelf, ThemeType>
}

export interface AlignSelfProps<ThemeType extends BaseTheme = RequiredTheme> {
  alignSelf?: ResponsiveValue<CSS.Property.AlignSelf, ThemeType>
}

export interface OrderProps<ThemeType extends BaseTheme = RequiredTheme> {
  order?: ResponsiveValue<CSS.Property.Order, ThemeType>
}

export interface FlexboxProps<ThemeType extends BaseTheme = RequiredTheme>
  extends
    AlignItemsProps<ThemeType>,
    AlignContentProps<ThemeType>,
    JustifyItemsProps<ThemeType>,
    JustifyContentProps<ThemeType>,
    FlexWrapProps<ThemeType>,
    FlexDirectionProps<ThemeType>,
    FlexProps<ThemeType>,
    FlexGrowProps<ThemeType>,
    FlexShrinkProps<ThemeType>,
    FlexBasisProps<ThemeType>,
    JustifySelfProps<ThemeType>,
    AlignSelfProps<ThemeType>,
    OrderProps<ThemeType> {}

// ---------------------------------------------------------------------------
// position
// ---------------------------------------------------------------------------

export interface ZIndexProps<ThemeType extends BaseTheme = RequiredTheme> {
  zIndex?: ResponsiveValue<CssScale<'zIndices', ThemeType, CSS.Property.ZIndex>, ThemeType>
}

export interface TopProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.Top<TLengthStyledSystem>, 'auto'>,
> {
  top?: ResponsiveValue<TVal, ThemeType>
}

export interface RightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.Right<TLengthStyledSystem>, 'auto'>,
> {
  right?: ResponsiveValue<TVal, ThemeType>
}

export interface BottomProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.Bottom<TLengthStyledSystem>, 'auto'>,
> {
  bottom?: ResponsiveValue<TVal, ThemeType>
}

export interface LeftProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.Left<TLengthStyledSystem>, 'auto'>,
> {
  left?: ResponsiveValue<TVal, ThemeType>
}

export interface PositionProps<ThemeType extends BaseTheme = RequiredTheme>
  extends
    ZIndexProps<ThemeType>,
    TopProps<ThemeType>,
    RightProps<ThemeType>,
    BottomProps<ThemeType>,
    LeftProps<ThemeType> {
  position?: ResponsiveValue<CSS.Property.Position, ThemeType>
}

// ---------------------------------------------------------------------------
// color
// ---------------------------------------------------------------------------

export interface TextColorProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'colors', ThemeType>,
> {
  color?: ResponsiveValue<TVal, ThemeType>
}

export interface BackgroundColorProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'colors', ThemeType>,
> {
  bg?: ResponsiveValue<TVal, ThemeType>
  backgroundColor?: ResponsiveValue<TVal, ThemeType>
}

export interface OpacityProps<ThemeType extends BaseTheme = RequiredTheme> {
  opacity?: ResponsiveValue<CSS.Property.Opacity, ThemeType>
}

export interface ColorProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'colors', ThemeType>,
>
  extends
    TextColorProps<ThemeType, TVal>,
    BackgroundColorProps<ThemeType, TVal>,
    OpacityProps<ThemeType> {}

// ---------------------------------------------------------------------------
// border
// ---------------------------------------------------------------------------

export interface BorderWidthProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'borderWidths', ThemeType>,
> {
  borderWidth?: ResponsiveValue<TVal, ThemeType>
  borderTopWidth?: ResponsiveValue<TVal, ThemeType>
  borderBottomWidth?: ResponsiveValue<TVal, ThemeType>
  borderLeftWidth?: ResponsiveValue<TVal, ThemeType>
  borderRightWidth?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  borderStyle?: ResponsiveValue<
    CssScale<'borderStyles', ThemeType, CSS.Property.BorderStyle>,
    ThemeType
  >
  borderTopStyle?: ResponsiveValue<
    CssScale<'borderStyles', ThemeType, CSS.Property.BorderTopStyle>,
    ThemeType
  >
  borderBottomStyle?: ResponsiveValue<
    CssScale<'borderStyles', ThemeType, CSS.Property.BorderBottomStyle>,
    ThemeType
  >
  borderLeftStyle?: ResponsiveValue<
    CssScale<'borderStyles', ThemeType, CSS.Property.BorderLeftStyle>,
    ThemeType
  >
  borderRightStyle?: ResponsiveValue<
    CssScale<'borderStyles', ThemeType, CSS.Property.BorderRightStyle>,
    ThemeType
  >
}

export interface BorderColorProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'colors', ThemeType>,
> {
  borderColor?: ResponsiveValue<TVal, ThemeType>
  borderTopColor?: ResponsiveValue<TVal, ThemeType>
  borderBottomColor?: ResponsiveValue<TVal, ThemeType>
  borderLeftColor?: ResponsiveValue<TVal, ThemeType>
  borderRightColor?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderRadiusProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = ThemeScale<'radii', ThemeType>,
> {
  borderRadius?: ResponsiveValue<TVal, ThemeType>
  borderTopLeftRadius?: ResponsiveValue<TVal, ThemeType>
  borderTopRightRadius?: ResponsiveValue<TVal, ThemeType>
  borderBottomLeftRadius?: ResponsiveValue<TVal, ThemeType>
  borderBottomRightRadius?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderTopProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'borders', ThemeType, CSS.Property.BorderTop<TLengthStyledSystem>>,
> {
  borderTop?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderRightProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'borders', ThemeType, CSS.Property.BorderRight<TLengthStyledSystem>>,
> {
  borderRight?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderBottomProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'borders', ThemeType, CSS.Property.BorderBottom<TLengthStyledSystem>>,
> {
  borderBottom?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderLeftProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'borders', ThemeType, CSS.Property.BorderLeft<TLengthStyledSystem>>,
> {
  borderLeft?: ResponsiveValue<TVal, ThemeType>
}

export interface BorderProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'borders', ThemeType, CSS.Property.Border<TLengthStyledSystem>>,
>
  extends
    BorderWidthProps<ThemeType>,
    BorderStyleProps<ThemeType>,
    BorderColorProps<ThemeType>,
    BorderRadiusProps<ThemeType>,
    BorderTopProps<ThemeType>,
    BorderRightProps<ThemeType>,
    BorderBottomProps<ThemeType>,
    BorderLeftProps<ThemeType> {
  border?: ResponsiveValue<TVal, ThemeType>
  borderX?: ResponsiveValue<TVal, ThemeType>
  borderY?: ResponsiveValue<TVal, ThemeType>
}

// ---------------------------------------------------------------------------
// background
// ---------------------------------------------------------------------------

export interface BackgroundImageProps<ThemeType extends BaseTheme = RequiredTheme> {
  backgroundImage?: ResponsiveValue<CSS.Property.BackgroundImage, ThemeType>
}

export interface BackgroundSizeProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.BackgroundSize<TLengthStyledSystem>,
> {
  backgroundSize?: ResponsiveValue<TVal, ThemeType>
}

export interface BackgroundPositionProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.BackgroundPosition<TLengthStyledSystem>,
> {
  backgroundPosition?: ResponsiveValue<TVal, ThemeType>
}

export interface BackgroundRepeatProps<ThemeType extends BaseTheme = RequiredTheme> {
  backgroundRepeat?: ResponsiveValue<CSS.Property.BackgroundRepeat, ThemeType>
}

export interface BackgroundProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.Background<TLengthStyledSystem>,
>
  extends
    BackgroundImageProps<ThemeType>,
    BackgroundSizeProps<ThemeType>,
    BackgroundPositionProps<ThemeType>,
    BackgroundRepeatProps<ThemeType> {
  background?: ResponsiveValue<TVal, ThemeType>
}

// ---------------------------------------------------------------------------
// grid
// ---------------------------------------------------------------------------

export interface GridGapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.GridGap<TLengthStyledSystem>>,
> {
  gridGap?: ResponsiveValue<TVal, ThemeType>
}

export interface GridColumnGapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.GridColumnGap<TLengthStyledSystem>>,
> {
  gridColumnGap?: ResponsiveValue<TVal, ThemeType>
}

export interface GridRowGapProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CssScale<'space', ThemeType, CSS.Property.GridRowGap<TLengthStyledSystem>>,
> {
  gridRowGap?: ResponsiveValue<TVal, ThemeType>
}

export interface GridColumnProps<ThemeType extends BaseTheme = RequiredTheme> {
  gridColumn?: ResponsiveValue<CSS.Property.GridColumn, ThemeType>
}

export interface GridRowProps<ThemeType extends BaseTheme = RequiredTheme> {
  gridRow?: ResponsiveValue<CSS.Property.GridRow, ThemeType>
}

export interface GridAutoFlowProps<ThemeType extends BaseTheme = RequiredTheme> {
  gridAutoFlow?: ResponsiveValue<CSS.Property.GridAutoFlow, ThemeType>
}

export interface GridAutoColumnsProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.GridAutoColumns<TLengthStyledSystem>,
> {
  gridAutoColumns?: ResponsiveValue<TVal, ThemeType>
}

export interface GridAutoRowsProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.GridAutoRows<TLengthStyledSystem>,
> {
  gridAutoRows?: ResponsiveValue<TVal, ThemeType>
}

export interface GridTemplateColumnsProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.GridTemplateColumns<TLengthStyledSystem>,
> {
  gridTemplateColumns?: ResponsiveValue<TVal, ThemeType>
}

export interface GridTemplateRowsProps<
  ThemeType extends BaseTheme = RequiredTheme,
  TVal = CSS.Property.GridTemplateRows<TLengthStyledSystem>,
> {
  gridTemplateRows?: ResponsiveValue<TVal, ThemeType>
}

export interface GridTemplateAreasProps<ThemeType extends BaseTheme = RequiredTheme> {
  gridTemplateAreas?: ResponsiveValue<CSS.Property.GridTemplateAreas, ThemeType>
}

export interface GridAreaProps<ThemeType extends BaseTheme = RequiredTheme> {
  gridArea?: ResponsiveValue<CSS.Property.GridArea, ThemeType>
}

// One entry of the `layout` prop on a frame: the margin and the max width.
interface LayoutFrameEntryProps<ThemeType extends BaseTheme> {
  margin?: ThemeValue<'space', ThemeType> | string
  mode?: 'fluid' | 'fixed'
  maxWidth?: string
}

// One entry of the `layout` prop on a grid: the frame plus its columns. The gutter is the grid's
// own `gap` / `columnGap`, not a `layout` field.
interface LayoutGridEntryProps<
  ThemeType extends BaseTheme,
> extends LayoutFrameEntryProps<ThemeType> {
  columns?: number
}

/**
 * Not in upstream styled-system: the page frame from `theme.layout` - its margin and max width
 * per breakpoint, no columns. Takes the same values as {@link LayoutGridProps}, minus the
 * column fields.
 */
export interface LayoutFrameProps<ThemeType extends BaseTheme = RequiredTheme> {
  layout?:
    | boolean
    | (LayoutFrameEntryProps<ThemeType> & {
        [key in BreakpointName<ThemeType>]?: LayoutFrameEntryProps<ThemeType>
      })
}

/**
 * Not in upstream styled-system: the layout grid from `theme.layout` on a Grid - `true` for the
 * theme's, or an entry whose fields replace it at every breakpoint (`{ maxWidth: '1280px' }`),
 * with entries under breakpoint names that replace it from there up (`{ lg: { columns: 16 } }`).
 * The gutter is the grid's own `gap` / `columnGap`.
 */
export interface LayoutGridProps<ThemeType extends BaseTheme = RequiredTheme> {
  layout?:
    | boolean
    | (LayoutGridEntryProps<ThemeType> & {
        [key in BreakpointName<ThemeType>]?: LayoutGridEntryProps<ThemeType>
      })
}

/**
 * Not in upstream styled-system: how many columns of a grid the element takes, or `'full'` for
 * the whole row.
 */
export interface SpanProps<ThemeType extends BaseTheme = RequiredTheme> {
  span?: ResponsiveValue<number | 'full', ThemeType>
}

export interface GridProps<ThemeType extends BaseTheme = RequiredTheme>
  extends
    GridGapProps<ThemeType>,
    GridColumnGapProps<ThemeType>,
    GridRowGapProps<ThemeType>,
    GridColumnProps<ThemeType>,
    GridRowProps<ThemeType>,
    GridAutoFlowProps<ThemeType>,
    GridAutoColumnsProps<ThemeType>,
    GridAutoRowsProps<ThemeType>,
    GridTemplateColumnsProps<ThemeType>,
    GridTemplateRowsProps<ThemeType>,
    GridTemplateAreasProps<ThemeType>,
    GridAreaProps<ThemeType> {}

// ---------------------------------------------------------------------------
// shadow
// ---------------------------------------------------------------------------

// `string | number` so it resolves against both object-keyed (`{ sm, md }`) and
// array-indexed (`[...]`) theme.shadows scales, plus raw CSS values.
export interface BoxShadowProps<ThemeType extends BaseTheme = RequiredTheme> {
  boxShadow?: ResponsiveValue<
    CssScale<'shadows', ThemeType, CSS.Property.BoxShadow | string | number>,
    ThemeType
  >
}

// `string | number` so it resolves against both object-keyed and array-indexed scales.
export interface TextShadowProps<ThemeType extends BaseTheme = RequiredTheme> {
  textShadow?: ResponsiveValue<
    CssScale<'shadows', ThemeType, CSS.Property.TextShadow | string | number>,
    ThemeType
  >
}

export interface ShadowProps<ThemeType extends BaseTheme = RequiredTheme>
  extends BoxShadowProps<ThemeType>, TextShadowProps<ThemeType> {}

// ---------------------------------------------------------------------------
// variant
// ---------------------------------------------------------------------------

export interface TextStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  textStyle?: ResponsiveValue<string, ThemeType>
}

export interface ButtonStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  variant?: ResponsiveValue<string, ThemeType>
}

export interface ColorStyleProps<ThemeType extends BaseTheme = RequiredTheme> {
  colors?: ResponsiveValue<string, ThemeType>
}
