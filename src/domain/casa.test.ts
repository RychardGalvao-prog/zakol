import { describe, expect, it } from 'vitest'
import { mesesAteMeta, ritmoMensal, tijolos } from './casa'

describe('tijolos', () => {
  it('distribui por quem aportou, em ordem', () => {
    const t = tijolos(400000, [
      { quem: 'R', valor: 3000, data: '2026-12-01' },
      { quem: 'H', valor: 2000, data: '2026-12-02' },
    ])
    expect(t).toHaveLength(400)
    expect(t.filter((x) => x === 'R')).toHaveLength(3)
    expect(t.filter((x) => x === 'H')).toHaveLength(2)
    expect(t[0]).toBe('R')
    expect(t[3]).toBe('H')
    expect(t[5]).toBeNull()
  })
  it('ordena por data mesmo se vier fora de ordem', () => {
    const t = tijolos(400000, [
      { quem: 'H', valor: 1000, data: '2026-12-02' },
      { quem: 'R', valor: 1000, data: '2026-12-01' },
    ])
    expect(t[0]).toBe('R')
    expect(t[1]).toBe('H')
  })
  it('nunca passa do total quando aportes excedem a meta', () => {
    const t = tijolos(400000, [{ quem: 'R', valor: 900000, data: '2026-12-01' }])
    expect(t).toHaveLength(400)
    expect(t.every((x) => x === 'R')).toBe(true)
  })
})

describe('ritmoMensal', () => {
  const ciclos = [
    { inicio: '2026-09-01', fim: '2026-09-30' },
    { inicio: '2026-10-01', fim: '2026-10-31' },
    { inicio: '2026-11-01', fim: '2026-11-30' },
  ]
  it('usa o planejado com menos de 3 ciclos', () => {
    expect(ritmoMensal([], ciclos.slice(0, 2), 50000)).toBe(50000)
  })
  it('media dos 3 ciclos', () => {
    const a = [
      { valor: 30000, data: '2026-09-05' },
      { valor: 30000, data: '2026-10-05' },
      { valor: 10000, data: '2026-10-31' },
      { valor: 20000, data: '2026-11-30' },
      { valor: 99999, data: '2026-12-01' },
    ]
    expect(ritmoMensal(a, ciclos, 1)).toBe(30000)
  })
})

describe('mesesAteMeta', () => {
  it('calcula e trata bordas', () => {
    expect(mesesAteMeta(6000000, 124000, 20000)).toBe(294)
    expect(mesesAteMeta(6000000, 0, 0)).toBeNull()
    expect(mesesAteMeta(1000, 1000, 100)).toBe(0)
  })
})
