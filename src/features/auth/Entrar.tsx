import { useState, type SyntheticEvent } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { z } from 'zod'
import { supabase } from '../../data/supabase'
import { Botao } from '../../ui/Botao'
import { ErroRede } from '../../ui/ErroRede'
import icone from './icone.webp'
import { useSessao } from './useSessao'

const esquema = z.object({
  email: z.email('Digite um e-mail válido.'),
  senha: z.string().min(1, 'Digite a senha.'),
})

type Erros = { email?: string; senha?: string }
type Falha = 'credencial' | 'limite' | 'rede' | 'outro' | null

function destinoSeguro(de: unknown): string {
  return typeof de === 'string' && de.startsWith('/') && !de.startsWith('//') && !de.startsWith('/entrar') ? de : '/'
}

const campo =
  'h-14 w-full rounded-2xl border border-linha bg-sup2 px-4 text-[17px] text-texto placeholder:text-texto2 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento-txt aria-[invalid=true]:border-alerta'

export function Entrar() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<Erros>({})
  const [falha, setFalha] = useState<Falha>(null)
  const [enviando, setEnviando] = useState(false)
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { userId } = useSessao()
  const destino = destinoSeguro((location.state as { de?: unknown } | null)?.de)

  const expirou = params.get('motivo') === 'expirou'

  if (userId && !enviando) return <Navigate to={destino} replace />

  async function enviar(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    const lido = esquema.safeParse({ email: email.trim(), senha })
    if (!lido.success) {
      const campos = z.flattenError(lido.error).fieldErrors
      setErros({ email: campos.email?.[0], senha: campos.senha?.[0] })
      setFalha(null)
      return
    }
    setErros({})
    setFalha(null)
    setEnviando(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: lido.data.email, password: lido.data.senha })
      if (error) {
        const semRede = error.name === 'AuthRetryableFetchError' || !error.status
        if (semRede) setFalha('rede')
        else if (error.status === 429) setFalha('limite')
        else if (error.status === 400 || error.code === 'invalid_credentials') setFalha('credencial')
        else setFalha('outro')
        return
      }
      navigate(destino, { replace: true })
    } catch {
      setFalha('rede')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-110 flex-col justify-center px-5 py-10">
      <img
        src={icone}
        alt="Zakol, um Z sobre moedas e um calendário"
        width={112}
        height={112}
        className="mb-8 size-28 self-start"
      />
      <h1 className="font-serif text-[40px] leading-[1.05]">
        Entrar no <em className="text-acento-txt">Zakol</em>
      </h1>
      <p className="mt-2 text-[15px] text-texto2">Seu dinheiro e sua rotina no mesmo lugar.</p>

      {expirou && (
        <p role="status" className="mt-6 rounded-2xl border border-linha bg-sup px-4 py-3 text-[15px]">
          Sua sessão expirou. Entre de novo.
        </p>
      )}

      <form onSubmit={enviar} noValidate className="mt-8 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-[13px] font-medium text-texto2">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            aria-invalid={erros.email ? true : undefined}
            aria-describedby={erros.email ? 'email-erro' : undefined}
            className={campo}
          />
          {erros.email && (
            <p id="email-erro" className="text-[13px] text-alerta">
              {erros.email}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="senha" className="text-[13px] font-medium text-texto2">
            Senha
          </label>
          <input
            id="senha"
            type="password"
            autoComplete="current-password"
            value={senha}
            onChange={(ev) => setSenha(ev.target.value)}
            aria-invalid={erros.senha ? true : undefined}
            aria-describedby={erros.senha ? 'senha-erro' : undefined}
            className={campo}
          />
          {erros.senha && (
            <p id="senha-erro" className="text-[13px] text-alerta">
              {erros.senha}
            </p>
          )}
        </div>

        {falha === 'credencial' && (
          <p role="alert" className="text-[15px] font-medium text-alerta">
            E-mail ou senha incorretos
          </p>
        )}
        {falha === 'limite' && (
          <p role="alert" className="text-[15px] font-medium text-alerta">
            Muitas tentativas. Espere um pouco e tente de novo.
          </p>
        )}
        {falha === 'outro' && (
          <p role="alert" className="text-[15px] font-medium text-alerta">
            Não deu para entrar agora. Tente de novo.
          </p>
        )}
        {falha === 'rede' && <ErroRede onTentar={() => enviar({ preventDefault() {} } as SyntheticEvent<HTMLFormElement>)} tentando={enviando} />}

        <Botao type="submit" variante="principal" carregando={enviando}>
          Entrar
        </Botao>
      </form>
    </main>
  )
}
