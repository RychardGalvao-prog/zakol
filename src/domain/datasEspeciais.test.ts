import { describe, expect, it } from 'vitest'
import { guardarPorSemana } from './datasEspeciais'

describe('guardarPorSemana', () => {
  it('divide o que falta pelas semanas, arredondando para cima', () => {
    expect(guardarPorSemana(6000, 1500, '2026-12-05', '2026-12-26')).toBe(1500)
    expect(guardarPorSemana(1000, 0, '2026-12-05', '2026-12-26')).toBe(334)
  })
  it('zero se ja guardou ou a data passou', () => {
    expect(guardarPorSemana(6000, 6000, '2026-12-05', '2026-12-26')).toBe(0)
    expect(guardarPorSemana(6000, 0, '2026-12-27', '2026-12-26')).toBe(0)
  })
  it('pelo menos uma semana', () => {
    expect(guardarPorSemana(1000, 0, '2026-12-25', '2026-12-26')).toBe(1000)
  })
})
