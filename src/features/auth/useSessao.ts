import { useCallback, useEffect, useState } from 'react'
import { queryClient, sinalizarExpirou } from '../../data/consultas'
import { supabase } from '../../data/supabase'

// Verdadeiro só durante o Sair de propósito. Um SIGNED_OUT fora disso é sessão vencida.
let saindo = false

/** Encerra só a sessão guardada no aparelho, sem avisar de novo que expirou. */
export async function encerrarSessaoLocal(): Promise<void> {
  if (saindo) return
  saindo = true
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch {
    // Sem rede ou já sem sessão: o aparelho segue para /entrar do mesmo jeito.
  } finally {
    saindo = false
  }
}

export function useSessao(): { userId: string | null; carregando: boolean; sair: () => Promise<void> } {
  const [userId, setUserId] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let vivo = true
    supabase.auth
      .getSession()
      .then(({ data }) => data.session?.user.id ?? null)
      .catch(() => null)
      .then((id) => {
        if (!vivo) return
        setUserId(id)
        setCarregando(false)
      })
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (!vivo) return
      setUserId(sessao?.user.id ?? null)
      setCarregando(false)
      if (evento === 'SIGNED_OUT' && !saindo) sinalizarExpirou()
    })
    return () => {
      vivo = false
      data.subscription.unsubscribe()
    }
  }, [])

  const sair = useCallback(async () => {
    saindo = true
    try {
      await supabase.auth.signOut()
    } finally {
      saindo = false
      // Dados da conta anterior nunca podem aparecer para a próxima.
      queryClient.clear()
    }
  }, [])

  return { userId, carregando, sair }
}
