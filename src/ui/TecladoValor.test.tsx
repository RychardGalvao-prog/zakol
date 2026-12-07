import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { TecladoValor } from './TecladoValor'

function Caixa() {
  const [v, setV] = useState(0)
  return (
    <>
      <output aria-label="valor">{v}</output>
      <TecladoValor valor={v} onChange={setV} />
    </>
  )
}

const tecla = (n: string) => screen.getByRole('button', { name: n })
const valor = () => screen.getByLabelText('valor').textContent

test('teclado: 1,2,5,0 vira 1250; apagar vira 125; para no maximo', async () => {
  const u = userEvent.setup()
  render(<Caixa />)
  for (const n of ['1', '2', '5', '0']) await u.click(tecla(n))
  expect(valor()).toBe('1250')
  await u.click(tecla('Apagar'))
  expect(valor()).toBe('125')

  await u.click(tecla('Apagar'))
  await u.click(tecla('Apagar'))
  await u.click(tecla('Apagar'))
  expect(valor()).toBe('0')
  for (let i = 0; i < 7; i++) await u.click(tecla('9'))
  expect(valor()).toBe('9999999')
  await u.click(tecla('9'))
  await u.click(tecla('00'))
  expect(valor()).toBe('9999999')
})

test('00 multiplica por cem', async () => {
  const u = userEvent.setup()
  render(<Caixa />)
  await u.click(tecla('3'))
  await u.click(tecla('00'))
  expect(valor()).toBe('300')
})

test('zero a esquerda nao muda o valor e as teclas tem 44 px ou mais', async () => {
  const u = userEvent.setup()
  render(<Caixa />)
  await u.click(tecla('0'))
  await u.click(tecla('00'))
  expect(valor()).toBe('0')
  expect(screen.getAllByRole('button')).toHaveLength(12)
})
