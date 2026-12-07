import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { rotas } from './rotas'

// A casca fica atrás da rota protegida: o teste entra com uma sessão de mentira.
vi.mock('../data/supabase', () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  },
}))

function renderComRotas(caminho: string) {
  const router = createMemoryRouter(rotas, { initialEntries: [caminho] })
  return render(<RouterProvider router={router} />)
}

test('casca mostra os 4 modulos na navegacao', async () => {
  renderComRotas('/')
  for (const n of ['Hoje', 'Dinheiro', 'Rotina', 'Nós dois'])
    expect(await screen.findByRole('link', { name: n })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Hoje' })).toHaveAttribute('aria-current', 'page')
})

test('rota de modulo marca o item ativo e mostra o titulo', async () => {
  renderComRotas('/dinheiro')
  expect(await screen.findByRole('link', { name: 'Dinheiro' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current')
  expect(screen.getByRole('heading', { name: 'Dinheiro' })).toBeInTheDocument()
})

test('subrota de dinheiro mantem o modulo ativo', async () => {
  renderComRotas('/dinheiro/historico')
  expect(await screen.findByRole('link', { name: 'Dinheiro' })).toHaveAttribute('aria-current', 'page')
})
