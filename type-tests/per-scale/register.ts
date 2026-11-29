import { themes } from '../shared/themes'

// A record: a scale left out takes the default.
declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
    values: { space: 'strict'; colors: 'strict'; sizes: 'strict'; radii: 'wide' }
  }
}
