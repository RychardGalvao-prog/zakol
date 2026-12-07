import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Botao } from './Botao'

test('botao dispara onClick uma vez', async () => {
  const fn = vi.fn()
  render(<Botao variante="principal" onClick={fn}>Salvar</Botao>)
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  expect(fn).toHaveBeenCalledTimes(1)
})

test('botao carregando fica desabilitado', () => {
  render(<Botao variante="principal" carregando>Salvar</Botao>)
  expect(screen.getByRole('button')).toBeDisabled()
})

test('botao carregando nao dispara onClick', async () => {
  const fn = vi.fn()
  render(<Botao variante="principal" carregando onClick={fn}>Salvar</Botao>)
  await userEvent.click(screen.getByRole('button'))
  expect(fn).not.toHaveBeenCalled()
})
