import { themes } from '../shared/themes'

// Themes only: no `values`, so every scale takes the default mode.
declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
  }
}
