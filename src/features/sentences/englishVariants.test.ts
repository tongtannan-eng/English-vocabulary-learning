import { describe, expect, it } from 'vitest'
import { normalizeEnglishVariants, splitEnglishVariants } from './englishVariants.ts'

describe('englishVariants', () => {
  it('splits trimmed non-empty lines and drops blanks', () => {
    expect(splitEnglishVariants('  A\n\nB  \r\nC')).toEqual(['A', 'B', 'C'])
    expect(splitEnglishVariants('   ')).toEqual([])
  })

  it('normalizes multiline English to one variant per line', () => {
    expect(normalizeEnglishVariants('  One.\n\n  Two.  ')).toBe('One.\nTwo.')
  })
})