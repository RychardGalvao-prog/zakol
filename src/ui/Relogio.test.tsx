import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { BlocoRelogio } from '../domain/relogio'
import { Relogio } from './Relogio'

const blocos: BlocoRelogio[] = [
  { id: 'o', ini: 6.67, fim: 8.25, nome: 'Ônibus pela Kennedy', tipo: 'deslocamento' },
  { id: 's', ini: 8.25, fim: 12, nome: 'SENAI', tipo: 'compromisso', cumprido: true },
  { id: 'a', ini: 14, fim: 16.5, nome: 'Academia', tipo: 'treino' },
]
const agora = 13 * 60 + 10

function desenhar() {
  return render(
    <Relogio blocos={blocos} agora={agora} gastos={[9 * 60, 12 * 60 + 40]} centro={<span>dá pra gastar hoje</span>} />,
  )
}

afterEach(() => vi.useRealTimers())

test('relogio tem um arco focavel com rotulo por bloco', () => {
  desenhar()
  const arcos = screen.getAllByRole('button', { name: /SENAI/ })
  expect(arcos).toHaveLength(1)
  expect(arcos[0]).toHaveAttribute('tabindex', '0')
  expect(arcos[0]).toHaveAccessibleName('SENAI, das 08:15 às 12:00')
  expect(screen.getAllByRole('button')).toHaveLength(3)
})

test('tocar num arco mostra nome e horario no centro e volta depois de 2,2 s', () => {
  vi.useFakeTimers()
  desenhar()
  const centro = screen.getByTestId('centro-relogio')
  expect(within(centro).getByText('dá pra gastar hoje')).toBeInTheDocument()

  fireEvent.click(screen.getByRole('button', { name: /SENAI/ }))
  expect(within(centro).getByText('SENAI')).toBeInTheDocument()
  expect(within(centro).getByText('08:15 às 12:00')).toBeInTheDocument()
  expect(within(centro).queryByText('dá pra gastar hoje')).toBeNull()

  act(() => vi.advanceTimersByTime(2100))
  expect(within(centro).getByText('SENAI')).toBeInTheDocument()

  act(() => vi.advanceTimersByTime(100))
  expect(within(centro).queryByText('SENAI')).toBeNull()
  expect(within(centro).getByText('dá pra gastar hoje')).toBeInTheDocument()
})

test('enter no arco focado tambem mostra o bloco no centro', () => {
  desenhar()
  fireEvent.keyDown(screen.getByRole('button', { name: /Academia/ }), { key: 'Enter' })
  expect(within(screen.getByTestId('centro-relogio')).getByText('Academia')).toBeInTheDocument()
})

test('relogio tem lista textual dos blocos para leitor de tela', () => {
  desenhar()
  const lista = screen.getByRole('list', { name: 'Blocos de hoje' })
  const itens = within(lista).getAllByRole('listitem')
  expect(itens.map((i) => i.textContent)).toEqual([
    'Ônibus pela Kennedy, das 06:40 às 08:15, não marcado',
    'SENAI, das 08:15 às 12:00, cumprido',
    'Academia, das 14:00 às 16:30',
  ])
})

test('bloco passado fica com opacidade reduzida', () => {
  desenhar()
  const arco = (nome: RegExp) => screen.getByRole('button', { name: nome }).querySelector('[data-arco]')
  expect(arco(/SENAI/)).toHaveStyle({ opacity: '0.45' })
  expect(arco(/Ônibus/)).toHaveStyle({ opacity: '0.45' })
  expect(arco(/Academia/)).toHaveStyle({ opacity: '1' })
})

test('relogio sem blocos ainda mostra o centro', () => {
  render(<Relogio blocos={[]} agora={agora} gastos={[]} centro={<span>R$ 20,00</span>} />)
  expect(screen.getByText('R$ 20,00')).toBeInTheDocument()
  expect(screen.queryAllByRole('button')).toHaveLength(0)
})

describe('bloco que passa da meia-noite', () => {
  const sono: BlocoRelogio[] = [{ id: 'z', ini: 22 + 40 / 60, fim: 5.5, nome: 'Dormir', tipo: 'livre' }]
  const opacidade = () => screen.getByRole('button', { name: /Dormir/ }).querySelector('[data-arco]')
  const item = () => within(screen.getByRole('list', { name: 'Blocos de hoje' })).getByRole('listitem').textContent

  test('as 23:00 esta acontecendo', () => {
    render(<Relogio blocos={sono} agora={23 * 60} gastos={[]} centro={null} />)
    expect(opacidade()).toHaveStyle({ opacity: '1' })
    expect(item()).toBe('Dormir, das 22:40 às 05:30, agora')
  })

  test('as 02:00 esta acontecendo', () => {
    render(<Relogio blocos={sono} agora={2 * 60} gastos={[]} centro={null} />)
    expect(opacidade()).toHaveStyle({ opacity: '1' })
    expect(item()).toBe('Dormir, das 22:40 às 05:30, agora')
  })

  test('as 06:00 ja passou', () => {
    render(<Relogio blocos={sono} agora={6 * 60} gastos={[]} centro={null} />)
    expect(opacidade()).toHaveStyle({ opacity: '0.45' })
    expect(item()).toBe('Dormir, das 22:40 às 05:30, não marcado')
  })

  test('as 20:00 ainda vai acontecer', () => {
    render(<Relogio blocos={sono} agora={20 * 60} gastos={[]} centro={null} />)
    expect(opacidade()).toHaveStyle({ opacity: '1' })
    expect(item()).toBe('Dormir, das 22:40 às 05:30')
  })
})

test('bloco curto vira um arco curto, nunca o anel inteiro', () => {
  const curtos: BlocoRelogio[] = [
    { id: 'c', ini: 10, fim: 10 + 3 / 60, nome: 'Cafe', tipo: 'livre' },
    { id: 'd', ini: 11, fim: 11 + 4.8 / 60, nome: 'Ligacao', tipo: 'livre' },
  ]
  render(<Relogio blocos={curtos} agora={8 * 60} gastos={[]} centro={null} />)
  for (const nome of [/Cafe/, /Ligacao/]) {
    const d = screen.getByRole('button', { name: nome }).querySelector('[data-arco]')!.getAttribute('d')!
    expect(d).toMatch(/ 0 0 1 /)
    const [x1, y1, x2, y2] = d.match(/-?[\d.]+/g)!.map(Number).filter((_, i) => [0, 1, 7, 8].includes(i))
    expect(Math.hypot(x2! - x1!, y2! - y1!)).toBeLessThan(5)
  }
})
