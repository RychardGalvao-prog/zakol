import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AvisoHost, avisar } from './Aviso'

afterEach(() => vi.useRealTimers())

// O aviso sai com uma animação curta; por isso a saída é conferida com waitFor.
const sumiu = (texto: string) => waitFor(() => expect(screen.queryByText(texto)).toBeNull())

test('aviso aparece, desfazer chama a funcao e some', async () => {
  const desfazer = vi.fn()
  render(<AvisoHost />)
  act(() => avisar('R$ 12,50 em Comida', { desfazer }))
  expect(screen.getByRole('status')).toHaveTextContent('R$ 12,50 em Comida')
  fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }))
  expect(desfazer).toHaveBeenCalledTimes(1)
  await sumiu('R$ 12,50 em Comida')
})

test('aviso some sozinho depois de 5 s', async () => {
  // Só os relógios de setTimeout são falsos; a animação de saída usa o quadro de verdade.
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  render(<AvisoHost />)
  act(() => avisar('Gasto apagado'))
  expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull()
  act(() => vi.advanceTimersByTime(4900))
  expect(screen.getByText('Gasto apagado')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(100))
  vi.useRealTimers()
  await sumiu('Gasto apagado')
})

test('aviso novo substitui o anterior', async () => {
  render(<AvisoHost />)
  act(() => avisar('primeiro'))
  act(() => avisar('segundo'))
  expect(screen.getByText('segundo')).toBeInTheDocument()
  await sumiu('primeiro')
})

test('apagar, desfazer com o mouse e apagar de novo: o segundo aviso ainda some sozinho', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  render(<AvisoHost />)
  act(() => avisar('Gasto apagado', { desfazer: () => {} }))
  const botao = screen.getByRole('button', { name: 'Desfazer' })
  // O mouse entra e o foco vai para o botao; o aviso some antes de qualquer pointerleave ou blur.
  fireEvent.pointerEnter(botao.parentElement!)
  fireEvent.focus(botao)
  fireEvent.click(botao)
  act(() => avisar('Gasto apagado de novo', { desfazer: () => {} }))
  act(() => vi.advanceTimersByTime(5000))
  vi.useRealTimers()
  await sumiu('Gasto apagado de novo')
})
