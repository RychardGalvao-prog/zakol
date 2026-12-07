import type { Centavos } from './tipos'

// Quanto do trabalho o valor custou, em minutos, arredondado para o múltiplo de 5 mais próximo.
export function precoEmMinutos(valor: Centavos, salario: Centavos, horasMes: number): number {
  if (salario <= 0 || horasMes <= 0) return 0
  const minutos = (valor / salario) * horasMes * 60
  return Math.round(minutos / 5) * 5
}

export function formatarDuracao(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h}h`
  return `${h}h${String(m).padStart(2, '0')}`
}
