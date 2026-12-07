import { Backspace } from '@phosphor-icons/react'
import type { Centavos } from '../domain/tipos'

type Props = {
  valor: Centavos
  onChange: (c: Centavos) => void
  /** maior valor aceito, em centavos (padrão R$ 99.999,99) */
  max?: Centavos
}

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'apagar'] as const
type Tecla = (typeof TECLAS)[number]

function proximoValor(valor: Centavos, tecla: Tecla, max: Centavos): Centavos {
  if (tecla === 'apagar') return Math.floor(valor / 10)
  const novo = tecla === '00' ? valor * 100 : valor * 10 + Number(tecla)
  return novo > max ? valor : novo
}

// Teclado de banco: os dígitos entram pela direita (1, 2, 5, 0 vira R$ 12,50).
export function TecladoValor({ valor, onChange, max = 9999999 }: Props) {
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {TECLAS.map((t) => (
        <button
          key={t}
          type="button"
          aria-label={t === 'apagar' ? 'Apagar' : undefined}
          onClick={() => {
            const novo = proximoValor(valor, t, max)
            if (novo !== valor) onChange(novo)
          }}
          className="flex h-[54px] items-center justify-center rounded-[14px] bg-sup2 text-[22px] font-medium text-texto tabular-nums transition-colors duration-[160ms] ease-ponteiro select-none hover:bg-linha focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento-txt motion-safe:active:scale-[.97]"
        >
          {t === 'apagar' ? <Backspace size={24} aria-hidden="true" /> : t}
        </button>
      ))}
    </div>
  )
}
