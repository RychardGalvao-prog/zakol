import { caminhoArco, horaEmTexto, pontoNoAnel } from './relogio'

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
