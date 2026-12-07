export type DataISO = string
export type Centavos = number
export type Ciclo = { inicio: DataISO; fim: DataISO }

export type Origem = 'normal' | 'fixa' | 'caixinha' | 'acerto' | 'ajuda'
export type PoteCiclo = { id: string; limite: Centavos; doDiaADia: boolean; acumula: boolean }
export type GastoDominio = {
  id: string
  valorCentavos: Centavos
  poteId: string | null
  data: DataISO
  origem: Origem
  parcelado: boolean
  apagado: boolean
}
