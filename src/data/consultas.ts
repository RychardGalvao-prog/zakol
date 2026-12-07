import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

/** 401 do servidor ou JWT vencido (PostgREST responde PGRST301 ou PGRST303). */
export function ehSessaoExpirada(erro: unknown): boolean {
  if (typeof erro !== 'object' || erro === null) return false
  const e = erro as { status?: unknown; code?: unknown; message?: unknown }
  if (e.status === 401 || e.code === 'PGRST301' || e.code === 'PGRST303') return true
  return typeof e.message === 'string' && /jwt expired/i.test(e.message)
}

const ouvintes = new Set<() => void>()

/** Quem quiser saber que a sessão venceu (a rota protegida) se inscreve aqui. */
export function aoExpirar(fn: () => void): () => void {
  ouvintes.add(fn)
  return () => {
    ouvintes.delete(fn)
  }
}

export function sinalizarExpirou(): void {
  for (const fn of ouvintes) fn()
}

function aoErrar(erro: unknown) {
  if (ehSessaoExpirada(erro)) sinalizarExpirou()
}

export const queryClient = new QueryClient({
  // Sessão vencida não melhora com nova tentativa: avisa na hora em vez de esperar as 3 tentativas.
  defaultOptions: { queries: { retry: (n, erro) => !ehSessaoExpirada(erro) && n < 3 } },
  queryCache: new QueryCache({ onError: aoErrar }),
  mutationCache: new MutationCache({ onError: aoErrar }),
})
