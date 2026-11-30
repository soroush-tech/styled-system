import type { ColorProps, SpaceProps } from '@soroush.tech/styled-system'
import type { themes } from '../shared/themes'

// What a library ships in its declarations: the register of its apps, with a default mode in its
// own interface, because an interface cannot override a member that a merge has already set.
export interface LibraryRegister {
  themes: typeof themes
  defaultValues: 'strict'
}

declare module '@soroush.tech/styled-system' {
  // oxlint-disable-next-line typescript/no-empty-object-type
  interface Register extends LibraryRegister {}
}

// The library's own props, which its declarations name and never inline.
export type BoxProps = SpaceProps & ColorProps
