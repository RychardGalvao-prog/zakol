import { diasRestantes } from './datas'
import type { Centavos, Ciclo, DataISO, GastoDominio, PoteCiclo } from './tipos'

const soma = (xs: Centavos[]): Centavos => xs.reduce((a, b) => a + b, 0)

function contaNoOrcamento(g: GastoDominio): boolean {
  return (g.origem === 'normal' || g.origem === 'caixinha') && !g.parcelado && !g.apagado
}

function noCiclo(d: DataISO, ciclo: Ciclo): boolean {
  return d >= ciclo.inicio && d <= ciclo.fim
}

export function resumoHoje(potes: PoteCiclo[], gastos: GastoDominio[], hoje: DataISO, ciclo: Ciclo) {
  const diaADia = new Set(potes.filter((p) => p.doDiaADia).map((p) => p.id))
  const D = soma(potes.filter((p) => p.doDiaADia).map((p) => p.limite))
  const validos = gastos.filter(
    (g) => contaNoOrcamento(g) && g.poteId !== null && diaADia.has(g.poteId) && noCiclo(g.data, ciclo),
  )
  const gastoAntes = soma(validos.filter((g) => g.data < hoje).map((g) => g.valorCentavos))
  const gastoHoje = soma(validos.filter((g) => g.data === hoje).map((g) => g.valorCentavos))
  const dias = diasRestantes(hoje, ciclo)
  return {
    hojeDisponivel: Math.floor((D - gastoAntes) / dias) - gastoHoje,
    gastoHoje,
    sobraCiclo: D - gastoAntes - gastoHoje,
    diasRestantes: dias,
  }
}

export function gastoPorPote(gastos: GastoDominio[], ciclo: Ciclo): Record<string, Centavos> {
  const r: Record<string, Centavos> = {}
  for (const g of gastos) {
    if (!contaNoOrcamento(g) || g.poteId === null || !noCiclo(g.data, ciclo)) continue
    r[g.poteId] = (r[g.poteId] ?? 0) + g.valorCentavos
  }
  return r
}

export function semDestino(x: {
  entradas: Centavos[]; herdado: Centavos; planos: Centavos[]; fixas: Centavos[]; parcelas: Centavos[]; limites: Centavos[]
}): Centavos {
  return soma(x.entradas) + x.herdado - soma(x.planos) - soma(x.fixas) - soma(x.parcelas) - soma(x.limites)
}

export function fecharCiclo(potes: PoteCiclo[], gastos: Record<string, Centavos>) {
  let voltaParaSemDestino = 0
  let estouro = 0
  const acumulado: Record<string, Centavos> = {}
  for (const p of potes) {
    const sobra = p.limite - (gastos[p.id] ?? 0)
    if (sobra < 0) estouro += -sobra
    else if (p.acumula) {
      if (sobra > 0) acumulado[p.id] = sobra
    } else voltaParaSemDestino += sobra
  }
  return { voltaParaSemDestino, estouro, acumulado }
}
