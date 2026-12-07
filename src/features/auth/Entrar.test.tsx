import { QueryObserver } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { Protegida } from '../../app/Protegida'
import { queryClient } from '../../data/consultas'
import { supabase } from '../../data/supabase'
import { Entrar } from './Entrar'
import { useSessao } from './useSessao'

vi.mock('../../data/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
  },
}))

const auth = vi.mocked(supabase.auth, true)
type Ouvinte = (evento: string, sessao: { user: { id: string } } | null) => void
const ouvintes = new Set<Ouvinte>()
const emitir: Ouvinte = (e, s) => ouvintes.forEach((o) => o(e, s))

function semSessao() {
  auth.getSession.mockResolvedValue({ data: { session: null }, error: null } as never)
}
function comSessao() {
  auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } }, error: null } as never)
}

beforeEach(() => {
  vi.resetAllMocks()
  queryClient.clear()
  ouvintes.clear()
  auth.onAuthStateChange.mockImplementation(((fn: Ouvinte) => {
    ouvintes.add(fn)
    return { data: { subscription: { unsubscribe: vi.fn() } } }
  }) as never)
  auth.signOut.mockImplementation((async () => {
    semSessao()
    emitir('SIGNED_OUT', null)
    return { error: null }
  }) as never)
  semSessao()
})

function montar(inicial: string) {
  const router = createMemoryRouter(
    [
      { path: '/entrar', element: <Entrar /> },
      {
        element: <Protegida />,
        children: [{ path: '/', element: <h1>Hoje</h1> }, { path: '/dinheiro', element: <h1>Dinheiro</h1> }],
      },
    ],
    { initialEntries: [inicial] },
  )
  render(<RouterProvider router={router} />)
  return router
}

async function preencher(email: string, senha: string) {
  await userEvent.type(screen.getByLabelText('E-mail'), email)
  if (senha) await userEvent.type(screen.getByLabelText('Senha'), senha)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

test('credencial errada mostra "E-mail ou senha incorretos"', async () => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: null, session: null },
    error: { name: 'AuthApiError', status: 400, code: 'invalid_credentials', message: 'Invalid login credentials' },
  } as never)
  montar('/entrar')
  await preencher('a@b.com', 'errada123')
  expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos')
})

test('sem rede mostra "Sem conexão. Tente de novo."', async () => {
  auth.signInWithPassword.mockRejectedValue(new TypeError('Failed to fetch'))
  montar('/entrar')
  await preencher('a@b.com', 'qualquer1')
  expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão. Tente de novo.')
})

test('valida e-mail e senha antes de chamar o Supabase', async () => {
  montar('/entrar')
  await preencher('nao-e-email', '')
  expect(auth.signInWithPassword).not.toHaveBeenCalled()
  expect(screen.getByText('Digite um e-mail válido.')).toBeInTheDocument()
  expect(screen.getByText('Digite a senha.')).toBeInTheDocument()
})

test('botao fica desabilitado enquanto envia e nao envia duas vezes', async () => {
  let resolver: (v: unknown) => void = () => {}
  auth.signInWithPassword.mockReturnValue(new Promise((r) => (resolver = r)) as never)
  montar('/entrar')
  await preencher('a@b.com', 'senha123')
  const botao = screen.getByRole('button', { name: 'Entrar' })
  expect(botao).toBeDisabled()
  await userEvent.click(botao)
  expect(auth.signInWithPassword).toHaveBeenCalledTimes(1)
  resolver({ data: { user: { id: 'u1' }, session: {} }, error: null })
})

test('login certo vai para a raiz', async () => {
  auth.signInWithPassword.mockImplementation((async () => {
    comSessao()
    return { data: { user: { id: 'u1' }, session: {} }, error: null }
  }) as never)
  const router = montar('/entrar')
  await preencher('a@b.com', 'senha123')
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
})

test('campos tem tipo e autocomplete certos e nao ha cadastro', () => {
  montar('/entrar')
  expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email')
  expect(screen.getByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email')
  expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
  expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'current-password')
  expect(screen.queryByText(/criar conta|cadastr/i)).toBeNull()
  expect(screen.getByRole('img', { name: /zakol/i })).toBeInTheDocument()
})

test('rota protegida sem sessao vai para /entrar', async () => {
  const router = montar('/dinheiro')
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
  expect(screen.queryByText(/sua sessão expirou/i)).toBeNull()
})

test('depois de entrar volta para a rota que o usuario tentou', async () => {
  auth.signInWithPassword.mockImplementation((async () => {
    comSessao()
    return { data: { user: { id: 'u1' }, session: {} }, error: null }
  }) as never)
  const router = montar('/dinheiro')
  await screen.findByLabelText('E-mail')
  await preencher('a@b.com', 'senha123')
  await waitFor(() => expect(router.state.location.pathname).toBe('/dinheiro'))
})

test('sair limpa o cache de consultas', async () => {
  comSessao()
  let sairFn: () => Promise<void> = async () => {}
  function Pega() {
    sairFn = useSessao().sair
    return <Outlet />
  }
  const router = createMemoryRouter([{ path: '/', element: <Pega /> }, { path: '/entrar', element: <h1>Entrar</h1> }])
  render(<RouterProvider router={router} />)
  queryClient.setQueryData(['x'], 1)
  await sairFn()
  expect(queryClient.getQueryData(['x'])).toBeUndefined()
  expect(auth.signOut).toHaveBeenCalled()
})

test('sessao expirada leva a /entrar com "Sua sessão expirou. Entre de novo."', async () => {
  comSessao()
  const router = montar('/')
  await screen.findByText('Hoje')
  emitir('SIGNED_OUT', null)
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
  expect(await screen.findByText('Sua sessão expirou. Entre de novo.')).toBeInTheDocument()
})

test('consulta com JWT expirado leva a /entrar?motivo=expirou', async () => {
  comSessao()
  const router = montar('/')
  await screen.findByText('Hoje')
  await queryClient
    .fetchQuery({ queryKey: ['y'], queryFn: () => Promise.reject({ code: 'PGRST301', message: 'JWT expired' }), retry: false })
    .catch(() => {})
  await waitFor(() => expect(router.state.location.search).toBe('?motivo=expirou'))
})

test('sair de proposito vai para /entrar sem aviso de expirada', async () => {
  comSessao()
  let sairFn: () => Promise<void> = async () => {}
  function Hoje() {
    sairFn = useSessao().sair
    return <h1>Hoje</h1>
  }
  const router = createMemoryRouter([
    { path: '/entrar', element: <Entrar /> },
    { element: <Protegida />, children: [{ path: '/', element: <Hoje /> }] },
  ])
  render(<RouterProvider router={router} />)
  await screen.findByText('Hoje')
  await sairFn()
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
  expect(screen.queryByText(/sua sessão expirou/i)).toBeNull()
})

test('depois de expirar, a sessao local e encerrada e voltar a / cai em /entrar', async () => {
  comSessao()
  const router = montar('/')
  await screen.findByText('Hoje')
  await queryClient
    .fetchQuery({ queryKey: ['z'], queryFn: () => Promise.reject({ status: 401, message: 'x' }), retry: false })
    .catch(() => {})
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
  await router.navigate('/')
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
})

test('quem ja tem sessao valida e abre /entrar?motivo=expirou e levado para dentro', async () => {
  comSessao()
  const router = montar('/entrar?motivo=expirou')
  await screen.findByText('Hoje')
  expect(router.state.location.pathname).toBe('/')
})

test('consulta expirada nao espera as tentativas automaticas', async () => {
  comSessao()
  const router = montar('/')
  await screen.findByText('Hoje')
  const queryFn = vi.fn(() => Promise.reject({ status: 401, message: 'x' }))
  const obs = new QueryObserver(queryClient, { queryKey: ['r'], queryFn })
  const parar = obs.subscribe(() => {})
  await waitFor(() => expect(router.state.location.search).toBe('?motivo=expirou'), { timeout: 1000 })
  expect(queryFn).toHaveBeenCalledTimes(1)
  parar()
})

test('muitas tentativas (429) mostra aviso proprio', async () => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: null, session: null },
    error: { name: 'AuthApiError', status: 429, code: 'over_request_rate_limit', message: 'rate' },
  } as never)
  montar('/entrar')
  await preencher('a@b.com', 'senha123')
  expect(await screen.findByRole('alert')).toHaveTextContent('Muitas tentativas. Espere um pouco e tente de novo.')
})

test('outro erro do servidor mostra mensagem generica, nao senha errada', async () => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: null, session: null },
    error: { name: 'AuthApiError', status: 500, code: 'unexpected_failure', message: 'x' },
  } as never)
  montar('/entrar')
  await preencher('a@b.com', 'senha123')
  const alerta = await screen.findByRole('alert')
  expect(alerta).toHaveTextContent('Não deu para entrar agora. Tente de novo.')
  expect(alerta).not.toHaveTextContent('incorretos')
})

test('getSession que falha encerra o carregando e vai para /entrar', async () => {
  auth.getSession.mockRejectedValue(new Error('x'))
  const router = montar('/')
  await waitFor(() => expect(router.state.location.pathname).toBe('/entrar'))
})
