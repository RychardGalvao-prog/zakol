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

  test('update antigo e ignorado', async () => {
    // relativo a agora (com folga p/ relogio) para valer em qualquer reexecucao
    const base = Date.now() + 5 * 60_000
    const doze = new Date(base).toISOString()
    const onze = new Date(base - 3_600_000).toISOString()
    const r1 = await a.from('perfis').upsert({ id: idA, nome: 'Doze', updated_at: doze })
    expect(r1.error).toBeNull()
    const r2 = await a.from('perfis').update({ nome: 'Onze', updated_at: onze }).eq('id', idA)
    expect(r2.error).toBeNull()

    const { data } = await a.from('perfis').select('nome, updated_at').eq('id', idA).single()
    expect(data?.nome).toBe('Doze')
    expect(new Date(data!.updated_at).toISOString()).toBe(doze)

    // volta o nome para o valor estavel usado pelos outros testes
    const volta = new Date(base + 1000).toISOString()
    await a.from('perfis').update({ nome: 'A', updated_at: volta }).eq('id', idA)
  })

  test('sem login nao le nenhum perfil', async () => {
    const anon = semLogin()
    const { data } = await anon.from('perfis').select()
    expect(data ?? []).toEqual([])
  })

  test('conta A nao cria perfil com o id da conta B', async () => {
    const { error } = await a.from('perfis').insert({ id: idB, nome: 'invasor' })
    expect(error).not.toBeNull()
    const { data } = await b.from('perfis').select('nome').eq('id', idB).single()
    expect(data?.nome).toBe('B')
  })
})
