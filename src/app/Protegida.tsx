import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { aoExpirar, queryClient } from '../data/consultas'
import { encerrarSessaoLocal, useSessao } from '../features/auth/useSessao'
import { Esqueleto } from '../ui/Esqueleto'

/** Envolve as rotas que exigem login. Sem sessão vai para /entrar; sessão vencida avisa o motivo. */
export function Protegida() {
  const { userId, carregando } = useSessao()
  const [expirou, setExpirou] = useState(false)
  const { pathname, search } = useLocation()

  useEffect(
    () =>
      aoExpirar(() => {
        queryClient.clear()
        setExpirou(true)
        void encerrarSessaoLocal()
      }),
    [],
  )

  // Sessão vencida manda para a tela de entrada com o motivo, mesmo que o logout tenha chegado antes.
  if (expirou) return <Navigate to="/entrar?motivo=expirou" replace state={{ de: pathname + search }} />
  if (carregando) {
    return (
      <div role="status" aria-busy="true" aria-label="Carregando" className="min-h-dvh bg-fundo p-5">
        <Esqueleto className="h-10 w-40" />
      </div>
    )
  }
  if (!userId) return <Navigate to="/entrar" replace state={{ de: pathname + search }} />
  return <Outlet />
}
