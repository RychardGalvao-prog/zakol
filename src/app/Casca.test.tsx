import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { rotas } from './rotas'

function renderComRotas(caminho: string) {
  const router = createMemoryRouter(rotas, { initialEntries: [caminho] })
  return render(<RouterProvider router={router} />)
}

test('casca mostra os 4 modulos na navegacao', () => {
  renderComRotas('/')
  for (const n of ['Hoje', 'Dinheiro', 'Rotina', 'Nós dois'])
    expect(screen.getByRole('link', { name: n })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('aria-current', 'page')
})

test('rota de modulo marca o item ativo e mostra o titulo', () => {
  renderComRotas('/dinheiro')
  expect(screen.getByRole('link', { name: 'Dinheiro' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current')
  expect(screen.getByRole('heading', { name: 'Dinheiro' })).toBeInTheDocument()
})

test('subrota de dinheiro mantem o modulo ativo', () => {
  renderComRotas('/dinheiro/historico')
  expect(screen.getByRole('link', { name: 'Dinheiro' })).toHaveAttribute('aria-current', 'page')
})
