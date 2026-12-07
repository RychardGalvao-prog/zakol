import { describe, expect, it } from 'vitest'
import { faturaPorVencimento, gerarParcelas, vencimentoDaCompra } from './cartao'

const nu = { id: 'nu', fechamento: 5, vencimento: 12 }

describe('vencimentoDaCompra', () => {
  it('compra antes do fechamento cai no mes', () => {
    expect(vencimentoDaCompra(nu, '2026-12-03')).toBe('2026-12-12')
  })
  it('compra no dia do fechamento vai para o mes seguinte', () => {
    expect(vencimentoDaCompra(nu, '2026-12-05')).toBe('2027-01-12')
  })
  it('vencimento antes do fechamento no mes fica no mes seguinte', () => {
    expect(vencimentoDaCompra({ id: 'x', fechamento: 28, vencimento: 5 }, '2026-12-10')).toBe('2027-01-05')
  })
  it('fechamento 31 em fevereiro ajusta para 28', () => {
    expect(vencimentoDaCompra({ id: 'y', fechamento: 31, vencimento: 10 }, '2027-02-27')).toBe('2027-03-10')
  })
  it('vencimento 31 ajusta ao ultimo dia de mes de 30 dias', () => {
    expect(vencimentoDaCompra({ id: 'z', fechamento: 5, vencimento: 31 }, '2026-04-02')).toBe('2026-04-30')
  })
  it('virada de ano', () => {
    expect(vencimentoDaCompra(nu, '2026-12-20')).toBe('2027-01-12')
  })
})

describe('gerarParcelas', () => {
  it('divide com o resto na parcela 1', () => {
    expect(gerarParcelas(100000, 3, nu, '2026-12-10')).toEqual([
      { numero: 1, valor: 33334, vencimento: '2027-01-12' },
      { numero: 2, valor: 33333, vencimento: '2027-02-12' },
      { numero: 3, valor: 33333, vencimento: '2027-03-12' },
    ])
  })
  it('n=1 gera uma parcela com o valor cheio', () => {
    expect(gerarParcelas(5000, 1, nu, '2026-12-03')).toEqual([
      { numero: 1, valor: 5000, vencimento: '2026-12-12' },
    ])
  })
  it('vencimento 31 ajusta mes a mes e volta ao 31', () => {
    const p = gerarParcelas(3000, 3, { id: 'z', fechamento: 5, vencimento: 31 }, '2027-01-02')
    expect(p.map((x) => x.vencimento)).toEqual(['2027-01-31', '2027-02-28', '2027-03-31'])
  })
  it('virada de ano nas parcelas', () => {
    const p = gerarParcelas(2000, 2, nu, '2026-11-01')
    expect(p.map((x) => x.vencimento)).toEqual(['2026-11-12', '2026-12-12'])
  })
})

describe('faturaPorVencimento', () => {
  it('soma so os itens do vencimento', () => {
    expect(
      faturaPorVencimento(nu, '2027-01-12', [
        { valor: 100, vencimento: '2027-01-12' },
        { valor: 250, vencimento: '2027-01-12' },
        { valor: 999, vencimento: '2027-02-12' },
      ]),
    ).toBe(350)
  })
  it('sem itens e zero', () => {
    expect(faturaPorVencimento(nu, '2027-01-12', [])).toBe(0)
  })
})
