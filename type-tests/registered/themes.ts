const light = {
  breakpoints: { sm: '40em', md: '64em' },
  space: { sm: '4px', md: '8px', huge: '64px' },
  sizes: { sidebar: '16rem', full: '100%' },
  radii: { round: '9999px', soft: '4px' },
  fontSizes: ['12px', '14px', '16px'] as const,
  colors: { primary: '#06c', white: '#fff' },
  zIndices: { modal: 100 },
  shadows: { raised: '0 1px 2px #0003' },
  borders: { thin: '1px solid #000' },
}

const dark = { ...light, colors: { primary: '#6af', white: '#fff' } }

export const themes = { light, dark }

declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
  }
}
