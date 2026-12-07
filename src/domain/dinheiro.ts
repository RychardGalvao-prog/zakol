import type { Centavos } from './tipos'

// Aceita 12,50  12,5  12  1.234,5  R$ 12,50. Recusa vazio, zero, negativo, texto e mais de 2 casas.
export function lerCentavos(texto: string): Centavos | null {
  const t = texto.trim().replace(/^R\$\s*/, '')
  const m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(t)
  if (!m) return null
  if ((m[1] ?? '').replace(/\./g, '').length > 11) return null
  const inteiro = Number((m[1] ?? '').replace(/\./g, ''))
  const frac = Number((m[2] ?? '').padEnd(2, '0') || '0')
  const total = inteiro * 100 + frac
  return total > 0 ? total : null
}

const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarBRL(c: Centavos): string {
  const texto = fmt.format(Math.abs(c) / 100).replace(/ /g, ' ')
  return c < 0 ? `-${texto}` : texto
}
