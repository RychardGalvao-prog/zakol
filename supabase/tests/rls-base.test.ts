import type { SupabaseClient } from '@supabase/supabase-js'
import { beforeAll, describe, expect, test } from 'vitest'
import { entrarComo, exigirVariaveis, idDe, semLogin } from './ajuda.ts'

describe('RLS de perfis', () => {
  let a: SupabaseClient
  let b: SupabaseClient
  let idA: string
  let idB: string

  beforeAll(async () => {
    exigirVariaveis()
    a = await entrarComo('A')
    b = await entrarComo('B')
    idA = await idDe(a)
    idB = await idDe(b)
    // linhas estaveis por conta (upsert no id), sem apagar nada
    for (const [c, id, nome] of [[a, idA, 'A'], [b, idB, 'B']] as const) {
      const { error } = await c.from('perfis').upsert({ id, nome })
      expect(error).toBeNull()
    }
  })

  test('conta B nao le nem altera perfil da conta A', async () => {
    const lido = await b.from('perfis').select().eq('id', idA)
    expect(lido.error).toBeNull()
    expect(lido.data).toEqual([])

    const upd = await b.from('perfis').update({ nome: 'x' }).eq('id', idA).select()
    expect(upd.data).toEqual([])

    const { data } = await a.from('perfis').select('nome').eq('id', idA).single()
    expect(data?.nome).toBe('A')
  })

  test('cada conta le so o proprio perfil', async () => {
    const { data } = await a.from('perfis').select('id')
    expect(data?.map((p) => p.id)).toEqual([idA])
  })

  test('update antigo e ignorado (update e upsert)', async () => {
    // updated_at dentro do limite de 2 min que o banco aceita no futuro
    const agora = Date.now()
    const doze = new Date(agora + 30_000).toISOString()
    const onze = new Date(agora - 60_000).toISOString()
    const r1 = await a.from('perfis').upsert({ id: idA, nome: 'Doze', updated_at: doze })
    expect(r1.error).toBeNull()

    const r2 = await a.from('perfis').update({ nome: 'Onze', updated_at: onze }).eq('id', idA)
    expect(r2.error).toBeNull()
    const r3 = await a.from('perfis').upsert({ id: idA, nome: 'Onze', updated_at: onze })
    expect(r3.error).toBeNull()

    const { data } = await a.from('perfis').select('nome, updated_at').eq('id', idA).single()
    expect(data?.nome).toBe('Doze')
    expect(new Date(data!.updated_at).toISOString()).toBe(doze)

    // volta o nome para o valor estavel usado pelos outros testes
    const volta = new Date(agora + 31_000).toISOString()
    const r4 = await a.from('perfis').update({ nome: 'A', updated_at: volta }).eq('id', idA)
    expect(r4.error).toBeNull()
  })

  test('updated_at muito no futuro e trazido para agora', async () => {
    const amanha = new Date(Date.now() + 86_400_000).toISOString()
    const r = await a.from('perfis').upsert({ id: idA, nome: 'A', updated_at: amanha })
    expect(r.error).toBeNull()
    const { data } = await a.from('perfis').select('updated_at').eq('id', idA).single()
    const dif = Math.abs(new Date(data!.updated_at).getTime() - Date.now())
    expect(dif).toBeLessThan(5 * 60_000)
  })

  test('sem login nao le nenhum perfil', async () => {
    const anon = semLogin()
    const { data, error } = await anon.from('perfis').select()
    // anon nao tem grant na tabela: o esperado e permissao negada
    expect(error?.code).toBe('42501')
    expect(data).toBeNull()
  })

  test('conta A nao cria perfil com o id da conta B', async () => {
    const { error } = await a.from('perfis').insert({ id: idB, nome: 'invasor' })
    // 42501 = bloqueada pela policy (e nao um erro de chave duplicada, 23505)
    expect(error?.code).toBe('42501')
    const { data } = await b.from('perfis').select('nome').eq('id', idB).single()
    expect(data?.nome).toBe('B')
  })
})
