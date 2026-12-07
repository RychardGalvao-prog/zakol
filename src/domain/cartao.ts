import type { Centavos, DataISO } from './tipos'

export type Cartao = { id: string; fechamento: number; vencimento: number }

const doisDigitos = (n: number) => String(n).padStart(2, '0')

function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate()
}

function montar(ano: number, mes: number, dia: number): DataISO {
  return `${ano}-${doisDigitos(mes)}-${doisDigitos(Math.min(dia, diasNoMes(ano, mes)))}`
}

function somarMeses(ano: number, mes: number, n: number): [number, number] {
  const idx = ano * 12 + (mes - 1) + n
  return [Math.floor(idx / 12), (idx % 12) + 1]
}

export function vencimentoDaCompra(c: Cartao, compra: DataISO): DataISO {
  const ano = Number(compra.slice(0, 4))
  const mes = Number(compra.slice(5, 7))
  const dia = Number(compra.slice(8, 10))

  // mes da fatura que fecha: antes do dia de fechamento fica no mes, senao no seguinte
  const fechaNoMes = dia < Math.min(c.fechamento, diasNoMes(ano, mes))
  const [fa, fm] = fechaNoMes ? [ano, mes] : somarMeses(ano, mes, 1)
  const fechamento = montar(fa, fm, c.fechamento)

  // primeira ocorrencia do dia de vencimento estritamente depois do fechamento
  const noMesDoFechamento = montar(fa, fm, c.vencimento)
  if (noMesDoFechamento > fechamento) return noMesDoFechamento
  const [va, vm] = somarMeses(fa, fm, 1)
  return montar(va, vm, c.vencimento)
}

export function gerarParcelas(
  valor: Centavos,
  n: number,
  c: Cartao,
  compra: DataISO,
): { numero: number; valor: Centavos; vencimento: DataISO }[] {
  const primeiro = vencimentoDaCompra(c, compra)
  const pa = Number(primeiro.slice(0, 4))
  const pm = Number(primeiro.slice(5, 7))
  const base = Math.floor(valor / n)
  const resto = valor - base * n
  return Array.from({ length: n }, (_, i) => {
    const [a, m] = somarMeses(pa, pm, i)
    return {
      numero: i + 1,
      valor: i === 0 ? base + resto : base,
      vencimento: montar(a, m, c.vencimento),
    }
  })
}

export function faturaPorVencimento(
  _c: Cartao,
  vencimento: DataISO,
  itens: { valor: Centavos; vencimento: DataISO }[],
): Centavos {
  return itens.filter((i) => i.vencimento === vencimento).reduce((s, i) => s + i.valor, 0)
}
