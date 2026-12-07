import { caminhoArco, duracaoBloco, horaEmTexto, pontoNoAnel, situacaoBloco } from './relogio'

test('ponto no anel: 0h no topo, sentido horario', () => {
  expect(pontoNoAnel(0, 100, 150)).toEqual([150, 50])
  expect(pontoNoAnel(6, 100, 150).map(Math.round)).toEqual([250, 150])
  expect(pontoNoAnel(12, 100, 150).map(Math.round)).toEqual([150, 250])
  expect(pontoNoAnel(18, 100, 150).map(Math.round)).toEqual([50, 150])
})

test('caminho do arco de 0h a 6h', () => {
  expect(caminhoArco(0, 6, 100, 150)).toBe('M150 50 A100 100 0 0 1 250 150')
})

test('arco de mais de 12 h usa o arco grande', () => {
  expect(caminhoArco(0, 18, 100, 150)).toBe('M150 50 A100 100 0 1 1 50 150')
})

test('arco que passa da meia-noite segue no sentido horario', () => {
  expect(caminhoArco(22, 2, 100, 150)).toContain(' 0 0 1 ')
})

test('hora decimal vira texto hh:mm', () => {
  expect(horaEmTexto(8.25)).toBe('08:15')
  expect(horaEmTexto(6.67)).toBe('06:40')
  expect(horaEmTexto(24)).toBe('00:00')
})

test('situacao de bloco que passa da meia-noite (sono 22:40 as 05:30)', () => {
  const sono = { ini: 22 + 40 / 60, fim: 5.5 }
  expect(situacaoBloco(sono, 23)).toBe('agora')
  expect(situacaoBloco(sono, 2)).toBe('agora')
  expect(situacaoBloco(sono, 6)).toBe('passado')
})

test('situacao de bloco comum', () => {
  const b = { ini: 8.25, fim: 12 }
  expect(situacaoBloco(b, 8)).toBe('futuro')
  expect(situacaoBloco(b, 9)).toBe('agora')
  expect(situacaoBloco(b, 12)).toBe('passado')
})

test('duracao conta a virada da meia-noite', () => {
  expect(duracaoBloco({ ini: 22, fim: 2 })).toBe(4)
  expect(duracaoBloco({ ini: 10, fim: 10.05 })).toBeCloseTo(0.05)
})

test('bloco da meia-noite: de noite, antes de comecar, e o sono de hoje (futuro)', () => {
  const sono = { ini: 22 + 40 / 60, fim: 5.5 }
  expect(situacaoBloco(sono, 20)).toBe('futuro')
  expect(situacaoBloco(sono, 14)).toBe('passado')
  expect(situacaoBloco(sono, 14.5)).toBe('futuro')
})
