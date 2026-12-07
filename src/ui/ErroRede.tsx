import { WifiSlash } from '@phosphor-icons/react'
import { Botao } from './Botao'

type Props = {
  onTentar: () => void
  tentando?: boolean
  mensagem?: string
}

export function ErroRede({ onTentar, tentando = false, mensagem = 'Sem conexão. Tente de novo.' }: Props) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 py-6">
      <p className="flex items-center gap-2 text-[15px] font-medium text-alerta">
        <WifiSlash size={22} aria-hidden="true" />
        {mensagem}
      </p>
      <Botao variante="secundario" carregando={tentando} onClick={onTentar}>
        Tentar de novo
      </Botao>
    </div>
  )
}
