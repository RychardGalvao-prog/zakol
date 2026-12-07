import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Conta = 'A' | 'B' | 'C'

const CONTAS: Conta[] = ['A', 'B', 'C']

/** Nomes das variaveis de ambiente que ainda nao foram preenchidas. */
export function variaveisFaltando(contas: Conta[] = CONTAS): string[] {
  const nomes = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']
  for (const c of contas) nomes.push(`TESTE_${c}_EMAIL`, `TESTE_${c}_SENHA`)
  return nomes.filter((n) => !process.env[n])
}

/** Falha cedo, em portugues, se faltar alguma credencial de teste. */
export function exigirVariaveis(contas: Conta[] = CONTAS): void {
  const faltando = variaveisFaltando(contas)
  if (faltando.length > 0) {
    throw new Error(
      `Testes de RLS sem credenciais. Faltam: ${faltando.join(', ')}. ` +
        'Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY em .env.local e ' +
        'TESTE_X_EMAIL e TESTE_X_SENHA (X = A, B, C) em .env.test.local.',
    )
  }
}

function cliente(): SupabaseClient {
  return createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

/** Cliente sem login (papel anon). */
export function semLogin(): SupabaseClient {
  exigirVariaveis([])
  return cliente()
}

/** Cliente novo e isolado, logado como a conta de teste informada. */
export async function entrarComo(conta: Conta): Promise<SupabaseClient> {
  exigirVariaveis([conta])
  const c = cliente()
  const { error } = await c.auth.signInWithPassword({
    email: process.env[`TESTE_${conta}_EMAIL`]!,
    password: process.env[`TESTE_${conta}_SENHA`]!,
  })
  if (error) throw new Error(`Login da conta de teste ${conta} falhou: ${error.message}`)
  return c
}

/** id do usuario logado no cliente. */
export async function idDe(c: SupabaseClient): Promise<string> {
  const { data, error } = await c.auth.getUser()
  if (error || !data.user) throw new Error('Cliente sem usuario logado')
  return data.user.id
}
