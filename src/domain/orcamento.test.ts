import { describe, expect, it } from 'vitest'
import { fecharCiclo, gastoPorPote, resumoHoje, semDestino } from './orcamento'
import type { GastoDominio } from './tipos'

const ciclo = { inicio: '2026-11-24', fim: '2026-12-13' } // faltam 10 dias em 2026-12-04
const dia = { id: 'p', limite: 30000, doDiaADia: true, acumula: false }
const g = (v: number, data: string, extra: Partial<GastoDominio> = {}): GastoDominio => ({
  id: crypto.randomUUID(), valorCentavos: v, poteId: 'p', data, origem: 'normal', parcelado: false, apagado: false, ...extra,
})

describe('resumoHoje', () => {
  it('divide o limite pelos dias restantes', () => {
    const r = resumoHoje([dia], [], '2026-12-04', ciclo)
    expect(r.hojeDisponivel).toBe(3000)
    expect(r.diasRestantes).toBe(10)
  })
  it('desconta o gasto de hoje', () => {
    expect(resumoHoje([dia], [g(1000, '2026-12-04')], '2026-12-04', ciclo))
      .toMatchObject({ hojeDisponivel: 2000, gastoHoje: 1000, sobraCiclo: 29000 })
  })
  it('fica negativo quando estoura', () => {
    expect(resumoHoje([{ ...dia, limite: 10000 }], [g(15000, '2026-12-04')], '2026-12-04', ciclo).hojeDisponivel).toBe(-14000)
  })
  it('conta fixa paga e parcela nao mexem no valor de hoje', () => {
    expect(resumoHoje([dia], [g(5000, '2026-12-04', { origem: 'fixa' }), g(9000, '2026-12-04', { parcelado: true })], '2026-12-04', ciclo).hojeDisponivel).toBe(3000)
  })
  it('pote que nao e do dia a dia nao entra', () => {
    expect(resumoHoje([dia, { id: 'q', limite: 50000, doDiaADia: false, acumula: true }], [], '2026-12-04', ciclo).hojeDisponivel).toBe(3000)
  })
  it('gasto apagado nao conta', () => {
    expect(resumoHoje([dia], [g(1000, '2026-12-04', { apagado: true })], '2026-12-04', ciclo).hojeDisponivel).toBe(3000)
  })
  it('gasto de pote que nao e do dia a dia nao entra', () => {
    expect(resumoHoje([dia], [g(7000, '2026-12-04', { poteId: 'q' })], '2026-12-04', ciclo).hojeDisponivel).toBe(3000)
  })
  it('gasto antes de hoje reduz a media, gasto fora do ciclo e futuro nao contam', () => {
    const r = resumoHoje([dia], [g(10000, '2026-12-01'), g(500, '2026-11-20'), g(500, '2026-12-05')], '2026-12-04', ciclo)
    expect(r.hojeDisponivel).toBe(2000)
    expect(r.sobraCiclo).toBe(20000)
  })
  it('caixinha conta', () => {
    expect(resumoHoje([dia], [g(1000, '2026-12-04', { origem: 'caixinha' })], '2026-12-04', ciclo).gastoHoje).toBe(1000)
  })
})

describe('gastoPorPote', () => {
  it('soma por pote ignorando o que nao conta', () => {
    const r = gastoPorPote([
      g(1000, '2026-12-01'), g(500, '2026-12-02'), g(200, '2026-12-02', { poteId: 'q' }),
      g(900, '2026-12-02', { apagado: true }), g(900, '2026-12-02', { origem: 'fixa' }),
      g(900, '2026-12-02', { parcelado: true }), g(900, '2026-12-02', { poteId: null }),
      g(900, '2026-10-02'),
    ], ciclo)
    expect(r).toEqual({ p: 1500, q: 200 })
  })
})

describe('semDestino', () => {
  it('zera quando tudo foi distribuido', () => {
    expect(semDestino({ entradas: [88842], herdado: -2500, planos: [8884, 4442], fixas: [6000], parcelas: [10000], limites: [40000, 17016] })).toBe(0)
  })
})

describe('fecharCiclo', () => {
  it('separa sobra, estouro e acumulado', () => {
    expect(fecharCiclo(
      [{ id: 'A', limite: 10000, doDiaADia: true, acumula: false }, { id: 'B', limite: 5000, doDiaADia: false, acumula: true }, { id: 'C', limite: 3000, doDiaADia: true, acumula: false }],
      { A: 6000, B: 1000, C: 5500 })).toEqual({ voltaParaSemDestino: 4000, estouro: 2500, acumulado: { B: 4000 } })
  })
})

describe('resumoHoje reforcos', () => {
  it('acerto e ajuda sao gasto real do pote', () => {
    const gs = [g(1000, '2026-12-04', { origem: 'acerto' }), g(500, '2026-12-04', { origem: 'ajuda' })]
    expect(resumoHoje([dia], gs, '2026-12-04', ciclo).hojeDisponivel).toBe(1500)
    expect(gastoPorPote(gs, ciclo)).toEqual({ p: 1500 })
  })
  it('hoje depois do fim do ciclo nao divide por zero nem negativo', () => {
    const r = resumoHoje([dia], [], '2026-12-20', ciclo)
    expect(r.diasRestantes).toBe(1)
    expect(r.hojeDisponivel).toBe(30000)
  })
  it('arredonda para baixo', () => {
    const c = { inicio: '2026-12-01', fim: '2026-12-13' }
    const p = { ...dia, limite: 1000 }
    expect(resumoHoje([p], [], '2026-12-11', c).hojeDisponivel).toBe(333)
    expect(resumoHoje([p], [g(2000, '2026-12-05')], '2026-12-11', c).hojeDisponivel).toBe(-334)
  })
})
