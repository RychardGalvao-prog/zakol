import type { Centavos, DataISO } from './tipos'

const DIA_MS = 86_400_000

function paraUTC(d: DataISO): number {
  const [a, m, dia] = d.split('-').map(Number) as [number, number, number]
  return Date.UTC(a, m - 1, dia)
}

export function guardarPorSemana(planejado: Centavos, guardado: Centavos, hoje: DataISO, data: DataISO): Centavos {
  const falta = planejado - guardado
  if (falta <= 0) return 0
  const dias = Math.round((paraUTC(data) - paraUTC(hoje)) / DIA_MS)
  if (dias < 0) return 0
  const semanas = Math.max(1, Math.ceil(dias / 7))
  return Math.ceil(falta / semanas)
}
