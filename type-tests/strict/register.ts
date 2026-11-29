import { themes } from '../shared/themes'

declare module '@soroush.tech/styled-system' {
  interface Register {
    themes: typeof themes
    values: 'strict'
  }
}
