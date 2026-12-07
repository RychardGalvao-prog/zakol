import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Folha } from './Folha'

function Tela({ onFechar }: { onFechar?: () => void }) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <button onClick={() => setAberta(true)}>Anotar gasto</button>
      <Folha
        aberta={aberta}
        titulo="Anotar gasto"
        onFechar={() => {
          onFechar?.()
          setAberta(false)
        }}
      >
        <button>Salvar</button>
      </Folha>
    </>
  )
}

test('folha e um dialogo modal rotulado pelo titulo e recebe o foco', async () => {
  const u = userEvent.setup()
  render(<Tela />)
  await u.click(screen.getByRole('button', { name: 'Anotar gasto' }))
  const dialogo = screen.getByRole('dialog', { name: 'Anotar gasto' })
  expect(dialogo).toHaveAttribute('aria-modal', 'true')
  expect(dialogo).toContainElement(document.activeElement as HTMLElement)
})

test('escape fecha a folha e o foco volta para quem abriu', async () => {
  const u = userEvent.setup()
  const onFechar = vi.fn()
  render(<Tela onFechar={onFechar} />)
  const abrir = screen.getByRole('button', { name: 'Anotar gasto' })
  await u.click(abrir)
  await u.keyboard('{Escape}')
  expect(onFechar).toHaveBeenCalledTimes(1)
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(abrir).toHaveFocus()
})

test('tab fica preso dentro da folha', async () => {
  const u = userEvent.setup()
  render(<Tela />)
  await u.click(screen.getByRole('button', { name: 'Anotar gasto' }))
  const dialogo = screen.getByRole('dialog')
  for (let i = 0; i < 4; i++) {
    await u.tab()
    expect(dialogo).toContainElement(document.activeElement as HTMLElement)
  }
})
