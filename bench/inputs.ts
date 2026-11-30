// What every bench file shares: the theme and props each API is called with, and how a file turns
// the two builds it compares into a config. The bench files hold one line each, so `local` and
// `previous` always run the very same inputs. `groups` has one entry per subpath of the package
// (core in two); its `prepare` gets the module of that subpath and returns what a case calls.
import { createRequire } from 'node:module'
import type { BenchConfig } from '@soroush.tech/bench'

type Mod = Record<string, any>
type Group = { names: string[]; prepare: (m: Mod) => () => unknown }

const theme = {
  breakpoints: { xs: 0, sm: '640px', md: '768px', lg: '1024px' },
  space: [0, 4, 8, 16, 32, 64, 128],
  sizes: { sm: '320px', md: '640px', lg: '960px' },
  colors: { brand: '#0af', muted: '#666', border: '#ddd', text: '#111' },
  fonts: { body: 'system-ui, sans-serif', mono: 'ui-monospace, monospace' },
  fontSizes: [12, 14, 16, 20, 24, 32],
  fontWeights: { normal: 400, bold: 700 },
  lineHeights: { body: 1.5, heading: 1.2 },
  radii: { sm: 2, md: 4 },
  borders: { thin: '1px solid #ddd' },
  shadows: { card: '0 1px 3px rgba(0, 0, 0, 0.2)' },
  zIndices: { modal: 100 },
  buttons: {
    primary: { color: 'white', bg: 'brand' },
    ghost: { color: 'brand', bg: 'transparent' },
  },
  textStyles: { heading: { fontSize: 5, fontWeight: 'bold' }, body: { fontSize: 2 } },
  colorStyles: { inverted: { color: 'white', bg: 'text' } },
  layout: {
    xs: { content: { columns: 4, margin: 2, gutter: 2, mode: 'fluid' } },
    md: { content: { columns: 8, margin: 4, gutter: 3, mode: 'fluid' } },
    lg: { content: { columns: 12, margin: 5, gutter: 4, mode: 'fixed', maxWidth: 'lg' } },
  },
}

const one = (name: string, props: object): Group => ({
  names: [name],
  prepare: (m) => () => m[name](props),
})

const cssArg = {
  color: 'text',
  p: [1, 2, 3],
  mx: -2,
  fontSize: [1, 2, 3],
  '&:hover': { color: 'brand', bg: 'muted' },
  '@media (min-width: 40em)': { m: 4, '& > a': { color: 'brand', px: 2 } },
  variant: 'buttons.primary',
}

export const groups: Record<string, Group> = {
  space: {
    names: ['space', 'margin', 'padding', 'gap'],
    prepare: (m) => {
      const props = {
        theme,
        m: [-2, 'auto', -3],
        mx: { xs: 1, md: -4 },
        p: [1, 2, 3],
        py: { xs: 1, lg: 4 },
        gap: [1, 2],
        rowGap: 2,
      }
      return () => [m.space(props), m.margin(props), m.padding(props), m.gap(props)]
    },
  },
  color: one('color', { theme, color: 'brand', bg: ['muted', 'brand'], opacity: 0.5 }),
  layout: one('layout', {
    theme,
    width: [1, '50%', 'md'],
    maxWidth: { xs: '100%', lg: 'lg' },
    height: 'auto',
    display: ['block', null, 'flex'],
    overflow: 'hidden',
    verticalAlign: 'middle',
  }),
  typography: one('typography', {
    theme,
    fontFamily: 'body',
    fontSize: [1, 2, 3],
    fontWeight: 'bold',
    lineHeight: 'body',
    letterSpacing: '0.02em',
    textAlign: { xs: 'left', md: 'center' },
  }),
  flexbox: one('flexbox', {
    theme,
    flexDirection: ['column', null, 'row'],
    alignItems: 'center',
    justifyContent: { xs: 'start', md: 'space-between' },
    flexWrap: 'wrap',
    flex: 1,
    order: 2,
  }),
  grid: {
    names: ['grid', 'layoutFrame', 'layoutGrid', 'layoutGridStyles', 'span'],
    prepare: (m) => {
      const gridProps = {
        theme,
        gridGap: [1, 2],
        gridTemplateColumns: ['1fr', 'repeat(3, 1fr)'],
        gridColumn: { xs: '1 / -1', md: 'span 2' },
        gridAutoFlow: 'row',
      }
      const layoutProps = { theme, layout: { lg: { columns: 16 } }, gap: [2, null, 4] }
      return () => [
        m.grid(gridProps),
        m.layoutFrame(layoutProps),
        m.layoutGrid(layoutProps),
        m.layoutGridStyles(theme, layoutProps.layout, layoutProps.gap),
        m.span({ theme, span: { xs: 'full', md: 6 } }),
      ]
    },
  },
  background: one('background', {
    theme,
    backgroundImage: 'url(a.png)',
    backgroundSize: ['cover', 'contain'],
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  }),
  border: one('border', {
    theme,
    border: 'thin',
    borderRadius: ['sm', 'md'],
    borderColor: 'border',
    borderBottom: { xs: 'none', md: 'thin' },
    borderWidth: 1,
  }),
  position: one('position', {
    theme,
    position: 'absolute',
    top: [0, 4],
    left: { xs: 0, md: 8 },
    zIndex: 'modal',
  }),
  shadow: one('shadow', { theme, boxShadow: ['card', 'none'], textShadow: '0 0 1px #000' }),
  variant: {
    names: ['variant', 'textStyle', 'buttonStyle', 'colorStyle'],
    prepare: (m) => {
      const own = m.variant({ scale: 'buttons', variants: theme.buttons })
      return () => [
        own({ theme, variant: ['primary', 'ghost'] }),
        m.buttonStyle({ theme, variant: 'primary' }),
        m.textStyle({ theme, textStyle: { xs: 'body', md: 'heading' } }),
        m.colorStyle({ theme, colors: 'inverted' }),
      ]
    },
  },
  css: {
    names: ['css', 'get', 'responsive'],
    prepare: (m) => {
      const sx = m.css(cssArg)
      const responsive = m.responsive({ p: [1, 2], m: { xs: 1, md: 2 }, color: 'text' })
      return () => [
        sx({ theme }),
        responsive(theme),
        m.get(theme, 'colors.brand', '#000'),
        m.get(theme, 'space.9', 0),
      ]
    },
  },
  'theme-get': {
    names: ['themeGet'],
    prepare: (m) => {
      const brand = m.themeGet('colors.brand', '#000')
      const gap = m.themeGet(['space', 3])
      return () => [brand({ theme }), gap({ theme }), m.themeGet('nope.deep', 1)({ theme })]
    },
  },
  props: {
    names: ['omit', 'pick'],
    prepare: (m) => {
      const props = { theme, m: 1, p: 2, color: 'brand', id: 'a', className: 'b', onClick: () => 0 }
      return () => [m.omit(props), m.pick(props)]
    },
  },
  'prop-types': {
    names: ['createPropTypes', 'propType'],
    prepare: (m) => {
      const names = ['m', 'p', 'color', 'bg', 'width', 'fontSize']
      return () => [m.createPropTypes(names), m.propType]
    },
  },
  'should-forward-prop': {
    names: ['createShouldForwardProp', 'props'],
    prepare: (m) => {
      const forward = m.createShouldForwardProp(['color', 'bg', 'm'])
      return () => ['color', 'id', 'p', 'onClick', 'width'].map((n) => forward(n)).concat(m.props)
    },
  },
  'core-parsers': {
    names: ['createParser', 'createStyleFunction', 'system', 'compose', 'get', 'merge'],
    prepare: (m) => {
      const spacing = m.system({
        m: { property: 'margin', scale: 'space' },
        p: { property: 'padding', scale: 'space' },
        color: { property: 'color', scale: 'colors' },
      })
      const sizing = m.createParser({
        width: m.createStyleFunction({ property: 'width', scale: 'sizes' }),
      })
      const both = m.compose(spacing, sizing)
      const props = { theme, m: [1, 2, 3], p: { xs: 1, md: 2 }, color: 'brand', width: 'md' }
      return () => [
        both(props),
        m.get(theme, 'colors.brand'),
        m.merge({ a: { b: 1 } }, { a: { c: 2 } }),
      ]
    },
  },
  'core-media': {
    names: [
      'createMediaQuery',
      'breakpointQueries',
      'createMediaHelpers',
      'createContainerQueries',
      'containerKey',
      'responsiveQueries',
    ],
    prepare: (m) => {
      const { breakpoints } = theme
      return () => {
        const media = m.createMediaHelpers(breakpoints)
        const container = m.createContainerQueries(breakpoints)
        return [
          m.createMediaQuery('40em'),
          m.breakpointQueries(breakpoints),
          media.up('md'),
          media.between('sm', 'lg'),
          container('card').down('lg'),
          m.containerKey('md'),
          m.responsiveQueries(breakpoints),
        ]
      }
    },
  },
}

const ROUNDS = 3

/**
 * CI: the builds, imported by path - `local`, `previous` (the last stable release) and, when
 * there is one, `prerelease` (the last alpha or rc of this version). A build whose file is not
 * there is `undefined`: `prerelease` is then no case, and `previous` runs `local`'s code.
 */
export const compare = (
  group: string,
  format: string,
  local: Mod,
  previous: Mod | undefined,
  prerelease?: Mod
): BenchConfig => {
  const { names, prepare } = groups[group]
  const built = (m: Mod | undefined): m is Mod => m !== undefined && names.every((n) => n in m)
  const ours = prepare(local)
  return {
    // Without a previous release of the API, `previous` runs `local`'s code: the ratio means nothing.
    name: `styled-system ${group} (${format})${built(previous) ? '' : ' - new API, no previous release'}`,
    cases: {
      local: ours,
      previous: built(previous) ? prepare(previous) : ours,
      ...(built(prerelease) && { prerelease: prepare(prerelease) }),
    },
    options: { rounds: ROUNDS },
  }
}

/**
 * CD: both versions from npm, read by path out of the install (the harness only loads a package's
 * root, and the root has not every subpath), on the first call - a warmup - so the load is not timed.
 */
export const published = (
  group: string,
  subpath: string,
  format: 'cjs' | 'mjs',
  name: string,
  previous: string,
  current: string
): BenchConfig => {
  const { names, prepare } = groups[group]
  const load = createRequire('/bench/')
  const read = (alias: string) => load(`/bench/node_modules/${alias}/dist/${subpath}.${format}`)
  let ours: (() => unknown) | undefined
  let theirs: (() => unknown) | undefined
  const local = () => {
    ours ??= prepare(read('current'))
    return ours()
  }
  const before = () => {
    if (!theirs) {
      let m: Mod = {}
      try {
        m = read('previous')
      } catch (error) {
        console.warn(`bench: ${group} could not be read from previous (${error})`)
      }
      const has = names.every((n) => n in m)
      if (!has) console.warn(`bench: ${group} is new - previous runs the code of current`)
      theirs = has ? prepare(m) : local
    }
    return theirs()
  }
  return {
    name: `styled-system ${group} (${format === 'cjs' ? 'CommonJS' : 'ES module'})`,
    packages: {
      previous: `${name}@${previous}`,
      current: `${name}@${current}`,
      'prop-types': 'prop-types@^15.8.1',
    },
    cases: { current: local, previous: before },
    options: { rounds: ROUNDS },
  }
}
