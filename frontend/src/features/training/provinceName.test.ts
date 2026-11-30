import { describe, expect, it } from 'vitest'
import { provinceName } from './provinceName.ts'

// QA-2026-11-29-N5 (US-0014 AC3): each province once, whichever list a center comes from.
describe('provinceName', () => {
  it.each([
    ['CaMaNaVa', 'CAMANAVA'],
    ['MuntiParLasTaPat', 'MUNTIPARLASTAPAT'],
    ['PaMaMariSan', 'PAMAMARISAN'],
    ['Maguindanao del Norte', 'Maguindanao Del Norte'],
    ['Misamis Occidental', 'MIsamis Occidental'],
    ['Tawi-Tawi', 'Tawi-tawi'],
    ['City of Manila', 'Manila City'],
    ['Pasay-Makati', 'PASMAK'],
    ['Mountain Province', 'Mt. Province'],
    ['Davao de Oro', 'Compostela Valley'],
    ['Samar', 'Samar (Western Samar)'],
    ['City of Isabela', 'Isabela City, Basilan'],
    ['City of Isabela', 'City of Isabela (Not a Province)'],
  ])('spells %s and %s the same', (name, variant) => {
    expect(provinceName(name)).toBe(name)
    expect(provinceName(variant)).toBe(name)
  })

  it('keeps different places apart, and blanks empty', () => {
    expect(provinceName('Isabela')).toBe('Isabela')
    expect(provinceName('Basilan')).toBe('Basilan')
    expect(provinceName('Eastern Samar')).toBe('Eastern Samar')
    expect(provinceName('Sarangani-Gensan')).toBe('Sarangani-Gensan')
    expect(provinceName('  ')).toBeNull()
    expect(provinceName(null)).toBeNull()
  })
})
