import { describe, expect, it } from 'vitest'
import { gap, margin, padding, space } from './space'

describe('space', () => {
  it('resolves padding from the scale', () => {
    expect(padding({ p: 2, theme: { space: [0, 4, 8, 16] } })).toEqual({ padding: 8 })
  })

  it('composes margin, padding and gap with shorthands', () => {
    expect(space({ m: 1, p: 1, gap: 1, theme: { space: [0, 4] } })).toEqual({
      margin: 4,
      padding: 4,
      gap: 4,
    })
  })

  // Not in upstream styled-system - gaps resolve against the same scale as margins.
  describe('gaps', () => {
    it('resolves gap, rowGap and columnGap from the scale', () => {
      expect(gap({ gap: 1, rowGap: 2, columnGap: 3, theme: { space: [0, 4, 8, 16] } })).toEqual({
        gap: 4,
        rowGap: 8,
        columnGap: 16,
      })
    })

    it('falls back to the default scale without a theme', () => {
      expect(gap({ gap: 2 })).toEqual({ gap: 8 })
    })

    it('passes through raw CSS values', () => {
      expect(gap({ gap: '1.5rem' })).toEqual({ gap: '1.5rem' })
    })

    it('resolves responsive arrays to media queries', () => {
      expect(gap({ gap: [1, 2], theme: { space: [0, 4, 8], breakpoints: ['40em'] } })).toEqual({
        gap: 4,
        '@media (width >= 40em)': { gap: 8 },
      })
    })
  })

  describe('negative margins', () => {
    it('negates a numeric scale value', () => {
      expect(margin({ m: -1, theme: { space: [0, 4] } })).toEqual({ margin: -4 })
    })

    it('prefixes a non-numeric scale value with a minus', () => {
      expect(margin({ m: -1, theme: { space: [0, '1rem'] } })).toEqual({
        margin: 'calc(1rem * -1)',
      })
    })

    it('wraps a negative reference in calc', () => {
      expect(margin({ m: -1, theme: { space: [0, 'var(--space-1)'] } })).toEqual({
        margin: 'calc(var(--space-1) * -1)',
      })
    })

    it('keeps a non-numeric scale value unchanged for positive indices', () => {
      expect(margin({ m: 1, theme: { space: [0, 'auto'] } })).toEqual({ margin: 'auto' })
    })

    it('negates a named scale value written as -<key>', () => {
      expect(margin({ m: '-sm', theme: { space: { sm: 4 } } })).toEqual({ margin: -4 })
      expect(margin({ m: '-sm', theme: { space: { sm: '1rem' } } })).toEqual({
        margin: 'calc(1rem * -1)',
      })
    })

    it('keeps a -<key> that the scale does not know as it is', () => {
      expect(margin({ m: '-sm', theme: { space: { md: 8 } } })).toEqual({ margin: '-sm' })
      expect(margin({ m: '-4px' })).toEqual({ margin: '-4px' })
    })

    it('keeps a key that is written with its minus in the scale', () => {
      expect(margin({ m: '-sm', theme: { space: { '-sm': 3 } } })).toEqual({ margin: 3 })
    })

    it('passes through non-number values', () => {
      expect(margin({ m: 'auto' })).toEqual({ margin: 'auto' })
    })
  })
})
