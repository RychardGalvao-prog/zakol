import { describe, expect, it } from 'vitest'
import { cicloQueContem, diasRestantes, ehDiaUtil, feriadosBancarios, hojeEmFortaleza, primeiroDiaUtil } from './datas'

describe('datas', () => {
  it('hoje em Fortaleza', () => {
    expect(hojeEmFortaleza(new Date('2026-12-05T02:30:00Z'))).toBe('2026-12-04')
  })
  it('feriados bancarios', () => {
    expect(feriadosBancarios(2027)).toEqual(expect.arrayContaining(
      ['2027-01-01', '2027-02-08', '2027-02-09', '2027-03-26', '2027-05-27', '2027-11-20', '2027-12-25']))
  })
  it('feriados de 2027 completos', () => {
    expect(feriadosBancarios(2027).sort()).toEqual([
      '2027-01-01', '2027-02-08', '2027-02-09', '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27',
      '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20', '2027-12-25'])
  })
  it('carnaval e sexta santa nao sao dias uteis', () => {
    expect(ehDiaUtil('2027-02-09')).toBe(false)
    expect(ehDiaUtil('2027-03-26')).toBe(false)
  })
  it('dia util', () => {
    expect(ehDiaUtil('2027-01-01')).toBe(false)
    expect(ehDiaUtil('2027-01-02')).toBe(false)
    expect(ehDiaUtil('2027-01-04')).toBe(true)
  })
  it('primeiro dia util', () => {
    expect(primeiroDiaUtil(2027, 1)).toBe('2027-01-04')
    expect(primeiroDiaUtil(2027, 5)).toBe('2027-05-03')
    expect(primeiroDiaUtil(2026, 12)).toBe('2026-12-01')
  })
  it('ciclo', () => {
    expect(cicloQueContem('2026-12-05', {})).toEqual({ inicio: '2026-12-01', fim: '2027-01-03' })
    expect(cicloQueContem('2027-01-02', {})).toEqual({ inicio: '2026-12-01', fim: '2027-01-03' })
    expect(cicloQueContem('2026-12-05', { '2026-12': '2026-12-03' })).toEqual({ inicio: '2026-12-03', fim: '2027-01-03' })
    expect(cicloQueContem('2026-12-02', { '2026-12': '2026-12-03' })).toEqual({ inicio: '2026-11-03', fim: '2026-12-02' })
  })
  it('dias restantes', () => {
    expect(diasRestantes('2026-12-05', { inicio: '2026-12-01', fim: '2027-01-03' })).toBe(30)
    expect(diasRestantes('2027-01-03', { inicio: '2026-12-01', fim: '2027-01-03' })).toBe(1)
  })
})
