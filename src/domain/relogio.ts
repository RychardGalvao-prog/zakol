// Geometria do relógio de 24 h. Horas em decimal (8.25 = 08:15), 0h no topo, sentido horário.

export type TipoBloco = 'compromisso' | 'deslocamento' | 'treino' | 'estudo' | 'livre' | 'a-dois'

export type BlocoRelogio = {
  id: string
  ini: number
  fim: number
  nome: string
  tipo: TipoBloco
  cumprido?: boolean
}

const arred = (n: number) => {
  const r = Math.round(n * 100) / 100
  return Object.is(r, -0) ? 0 : r
}

export function pontoNoAnel(hora: number, raio: number, centro: number): [number, number] {
  const ang = (hora / 24) * 2 * Math.PI
  return [centro + raio * Math.sin(ang), centro - raio * Math.cos(ang)]
}

export function caminhoArco(ini: number, fim: number, raio: number, centro: number): string {
  // Bloco que atravessa a meia-noite (22h às 2h) continua no sentido horário.
  let duracao = fim - ini
  if (duracao <= 0) duracao += 24
  duracao = Math.min(duracao, 23.99)
  const [x1, y1] = pontoNoAnel(ini, raio, centro).map(arred)
  const [x2, y2] = pontoNoAnel(ini + duracao, raio, centro).map(arred)
  const grande = duracao > 12 ? 1 : 0
  return `M${x1} ${y1} A${raio} ${raio} 0 ${grande} 1 ${x2} ${y2}`
}

export function horaEmTexto(hora: number): string {
  const min = Math.round(hora * 60) % (24 * 60)
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

type Faixa = Pick<BlocoRelogio, 'ini' | 'fim'>

/** Duração em horas; um bloco que passa da meia-noite (22h às 2h) dura 4 h. */
export function duracaoBloco({ ini, fim }: Faixa): number {
  return fim > ini ? fim - ini : fim + 24 - ini
}

/**
 * Onde o bloco está em relação a agora (hora decimal).
 * Bloco que passa da meia-noite está acontecendo depois do início ou antes do fim;
 * no intervalo entre o fim e o início, a primeira metade é a madrugada que passou
 * e a segunda metade é o bloco de hoje à noite, que ainda vem.
 */
export function situacaoBloco({ ini, fim }: Faixa, agoraH: number): 'passado' | 'agora' | 'futuro' {
  if (fim <= ini) {
    if (agoraH >= ini || agoraH < fim) return 'agora'
    return agoraH < (fim + ini) / 2 ? 'passado' : 'futuro'
  }
  if (agoraH >= fim) return 'passado'
  return agoraH >= ini ? 'agora' : 'futuro'
}
