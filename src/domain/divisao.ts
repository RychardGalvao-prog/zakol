import type { Centavos } from './tipos'

export type Divisao = {
  modo: 'metade' | 'valor' | 'porcentagem'
  total: Centavos
  pagou: string
  membros: [string, string]
  partes: Record<string, number>
}

// Os centavos que sobram ficam com quem pagou.
export function partesDe(d: Divisao): Record<string, Centavos> {
  const [a, b] = d.membros
  const outro = d.pagou === a ? b : a
  if (d.modo === 'valor') {
    const pa = d.partes[a] ?? 0
    const pb = d.partes[b] ?? 0
    if (pa + pb !== d.total) throw new Error('As partes não somam o total')
    return { [a]: pa, [b]: pb }
  }
  const pct = d.modo === 'metade' ? 50 : (d.partes[outro] ?? 0)
  if (d.modo === 'porcentagem' && (d.partes[a] ?? 0) + (d.partes[b] ?? 0) !== 100) {
    throw new Error('As porcentagens não somam 100')
  }
  const doOutro = Math.floor((d.total * pct) / 100)
  return { [outro]: doOutro, [d.pagou]: d.total - doOutro }
}

// Positivo quando o outro te deve.
export function saldoCasal(
  divisoes: Divisao[],
  acertos: { de: string; para: string; valor: Centavos }[],
  eu: string,
): Centavos {
  let saldo = 0
  for (const d of divisoes) {
    const partes = partesDe(d)
    const outro = d.membros[0] === eu ? d.membros[1] : d.membros[0]
    if (d.pagou === eu) saldo += partes[outro] ?? 0
    else saldo -= partes[eu] ?? 0
  }
  for (const a of acertos) {
    if (a.para === eu) saldo -= a.valor
    else if (a.de === eu) saldo += a.valor
  }
  return saldo
}
