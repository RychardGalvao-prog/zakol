import { describe, expect, it } from 'vitest'
import { partesDe, saldoCasal } from './divisao'

const m: [string, string] = ['R', 'H']

describe('partesDe', () => {
  it('metade, sobra com quem pagou', () => {
    expect(partesDe({ modo: 'metade', total: 5001, pagou: 'R', membros: m, partes: {} })).toEqual({ R: 2501, H: 2500 })
    expect(partesDe({ modo: 'metade', total: 5001, pagou: 'H', membros: m, partes: {} })).toEqual({ R: 2500, H: 2501 })
  })
  it('valor exato e erro se nao fecha', () => {
    expect(partesDe({ modo: 'valor', total: 5000, pagou: 'R', membros: m, partes: { R: 1000, H: 4000 } })).toEqual({ R: 1000, H: 4000 })
    expect(() => partesDe({ modo: 'valor', total: 5000, pagou: 'R', membros: m, partes: { R: 1000, H: 3000 } })).toThrow()
  })
  it('porcentagem, sobra com quem pagou', () => {
    expect(partesDe({ modo: 'porcentagem', total: 1001, pagou: 'R', membros: m, partes: { R: 70, H: 30 } })).toEqual({ R: 701, H: 300 })
  })
})

describe('saldoCasal', () => {
  const d = { modo: 'metade' as const, total: 5000, pagou: 'R', membros: m, partes: {} }
  it('outro te deve', () => {
    expect(saldoCasal([d], [], 'R')).toBe(2500)
  })
  it('eu devo', () => {
    expect(saldoCasal([d], [], 'H')).toBe(-2500)
  })
  it('acerto zera', () => {
    expect(saldoCasal([d], [{ de: 'H', para: 'R', valor: 2500 }], 'R')).toBe(0)
  })
  it('acerto meu aumenta o saldo', () => {
    expect(saldoCasal([{ ...d, pagou: 'H' }], [{ de: 'R', para: 'H', valor: 2500 }], 'R')).toBe(0)
  })
})
