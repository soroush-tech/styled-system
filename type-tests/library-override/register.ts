import '../library/library'

// The app overrides the library's default for every scale but one.
declare module '@soroush.tech/styled-system' {
  interface Register {
    values: { space: 'wide'; colors: 'wide' }
  }
}
