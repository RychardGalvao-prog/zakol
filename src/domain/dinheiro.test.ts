import { describe, expect, it } from 'vitest'
import { formatarBRL, lerCentavos } from './dinheiro'

describe('dinheiro', () => {
  it('le valores validos', () => {
    expect(lerCentavos('12,50')).toBe(1250)
    expect(lerCentavos('12,5')).toBe(1250)
    expect(lerCentavos('1.234,5')).toBe(123450)
    expect(lerCentavos('R$ 12,50')).toBe(1250)
    expect(lerCentavos(' R$12 ')).toBe(1200)
    expect(lerCentavos('12')).toBe(1200)
  })
  it('recusa valores ruins', () => {
    for (const ruim of ['', '0', '0,00', '-5', 'abc', '1,234', '12,', 'R$']) expect(lerCentavos(ruim)).toBeNull()
    expect(lerCentavos('99999999999999')).toBeNull()
    expect(lerCentavos('99999999999')).toBe(9999999999900)
    expect(lerCentavos('100000000000')).toBeNull()
  })
  it('formata em reais', () => {
    expect(formatarBRL(123456)).toBe('R$ 1.234,56')
    expect(formatarBRL(-2500)).toBe('-R$ 25,00')
  })
})
