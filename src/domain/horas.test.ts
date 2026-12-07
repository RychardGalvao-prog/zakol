import { describe, expect, it } from 'vitest'
import { formatarDuracao, precoEmMinutos } from './horas'

describe('horas', () => {
  it('preco em minutos arredonda para 5', () => {
    expect(precoEmMinutos(1250, 88842, 88)).toBe(75)
  })
  it('salario ou horas zerados dao 0', () => {
    expect(precoEmMinutos(1250, 0, 88)).toBe(0)
    expect(precoEmMinutos(1250, 88842, 0)).toBe(0)
  })
  it('formata duracao', () => {
    expect(formatarDuracao(75)).toBe('1h15')
    expect(formatarDuracao(40)).toBe('40 min')
    expect(formatarDuracao(120)).toBe('2h')
    expect(formatarDuracao(0)).toBe('0 min')
  })
})
