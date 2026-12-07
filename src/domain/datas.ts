import { formatInTimeZone } from 'date-fns-tz'
import type { Ciclo, DataISO } from './tipos'

const FUSO = 'America/Fortaleza'
const DIA_MS = 86_400_000

export function hojeEmFortaleza(agora: Date): DataISO {
  return formatInTimeZone(agora, FUSO, 'yyyy-MM-dd')
}

const doisDigitos = (n: number) => String(n).padStart(2, '0')

function paraUTC(d: DataISO): number {
  const [a, m, dia] = d.split('-').map(Number) as [number, number, number]
  return Date.UTC(a, m - 1, dia)
}

function deUTC(ms: number): DataISO {
  const x = new Date(ms)
  return `${x.getUTCFullYear()}-${doisDigitos(x.getUTCMonth() + 1)}-${doisDigitos(x.getUTCDate())}`
}

function somarDias(d: DataISO, n: number): DataISO {
  return deUTC(paraUTC(d) + n * DIA_MS)
}

// Páscoa pelo algoritmo de Meeus/Jones/Butcher
function pascoa(ano: number): DataISO {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return `${ano}-${doisDigitos(mes)}-${doisDigitos(dia)}`
}

export function feriadosBancarios(ano: number): DataISO[] {
  const fixos = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25']
    .map((md) => `${ano}-${md}`)
  const p = pascoa(ano)
  return [...fixos, somarDias(p, -48), somarDias(p, -47), somarDias(p, -2), somarDias(p, 60)].sort()
}

export function ehDiaUtil(d: DataISO): boolean {
  const dow = new Date(paraUTC(d)).getUTCDay()
  if (dow === 0 || dow === 6) return false
  return !feriadosBancarios(Number(d.slice(0, 4))).includes(d)
}

export function primeiroDiaUtil(ano: number, mes: number): DataISO {
  let d = `${ano}-${doisDigitos(mes)}-01`
  while (!ehDiaUtil(d)) d = somarDias(d, 1)
  return d
}

function chaveMes(ano: number, mes: number): string {
  return `${ano}-${doisDigitos(mes)}`
}

function inicioDoMes(ano: number, mes: number, ajustes: Record<string, DataISO>): DataISO {
  return ajustes[chaveMes(ano, mes)] ?? primeiroDiaUtil(ano, mes)
}

function mesSeguinte(ano: number, mes: number): [number, number] {
  return mes === 12 ? [ano + 1, 1] : [ano, mes + 1]
}

function mesAnterior(ano: number, mes: number): [number, number] {
  return mes === 1 ? [ano - 1, 12] : [ano, mes - 1]
}

export function cicloQueContem(d: DataISO, ajustes: Record<string, DataISO>): Ciclo {
  let ano = Number(d.slice(0, 4))
  let mes = Number(d.slice(5, 7))
  // recua enquanto o início do mês candidato for depois de d
  while (inicioDoMes(ano, mes, ajustes) > d) [ano, mes] = mesAnterior(ano, mes)
  // avança enquanto o próximo ciclo já tiver começado
  for (;;) {
    const [pa, pm] = mesSeguinte(ano, mes)
    if (inicioDoMes(pa, pm, ajustes) <= d) [ano, mes] = [pa, pm]
    else break
  }
  const [pa, pm] = mesSeguinte(ano, mes)
  return { inicio: inicioDoMes(ano, mes, ajustes), fim: somarDias(inicioDoMes(pa, pm, ajustes), -1) }
}

// Conta hoje e o último dia do ciclo.
export function diasRestantes(hoje: DataISO, ciclo: Ciclo): number {
  return Math.round((paraUTC(ciclo.fim) - paraUTC(hoje)) / DIA_MS) + 1
}
