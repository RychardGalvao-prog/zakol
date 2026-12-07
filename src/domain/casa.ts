import type { Centavos, Ciclo, DataISO } from './tipos'

// Cada tijolo vale meta / total. O tijolo é de quem fez o aporte que cruzou o seu limite.
export function tijolos(
  meta: Centavos,
  aportes: { quem: string; valor: Centavos; data: DataISO }[],
  total = 400,
): (string | null)[] {
  const donos: (string | null)[] = new Array<string | null>(total).fill(null)
  if (meta <= 0) return donos
  const ordenados = [...aportes].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0))
  let acumulado = 0
  let preenchidos = 0
  for (const ap of ordenados) {
    acumulado += ap.valor
    const alvo = Math.min(total, Math.floor((acumulado * total) / meta))
    for (; preenchidos < alvo; preenchidos++) donos[preenchidos] = ap.quem
  }
  return donos
}

// Média dos aportes por ciclo. Com menos de 3 ciclos de histórico, vale o planejado.
export function ritmoMensal(
  aportes: { valor: Centavos; data: DataISO }[],
  ciclos: Ciclo[],
  planejado: Centavos,
): Centavos {
  if (ciclos.length < 3) return planejado
  const soma = ciclos.reduce(
    (acc, c) => acc + aportes.filter((a) => a.data >= c.inicio && a.data <= c.fim).reduce((s, a) => s + a.valor, 0),
    0,
  )
  return Math.round(soma / ciclos.length)
}

export function mesesAteMeta(meta: Centavos, jaGuardado: Centavos, porMes: Centavos): number | null {
  if (porMes <= 0) return null
  if (jaGuardado >= meta) return 0
  return Math.ceil((meta - jaGuardado) / porMes)
}
