import type { ReactNode } from 'react'
import { Botao } from './Botao'

type Props = {
  titulo: string
  texto?: ReactNode
  acao?: { rotulo: string; onClick: () => void }
}

/** Tela ou lista sem nada ainda: diz o que falta e convida a agir. */
export function EstadoVazio({ titulo, texto, acao }: Props) {
  return (
    <div className="flex flex-col items-start gap-2 py-6">
      <p className="font-serif text-[22px] leading-tight text-texto">{titulo}</p>
      {texto && <p className="text-[15px] leading-normal text-texto2">{texto}</p>}
      {acao && (
        <Botao variante="secundario" className="mt-3" onClick={acao.onClick}>
          {acao.rotulo}
        </Botao>
      )}
    </div>
  )
}
