import type { ButtonHTMLAttributes } from 'react'

type Variante = 'principal' | 'secundario' | 'texto'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante: Variante
  carregando?: boolean
}

const base =
  'inline-flex h-14 w-full items-center justify-center rounded-full px-6 text-[17px] font-semibold ' +
  'transition-transform duration-[160ms] ease-ponteiro motion-safe:active:scale-[.98] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento-txt ' +
  'disabled:cursor-not-allowed disabled:opacity-60 disabled:motion-safe:active:scale-100'

const porVariante: Record<Variante, string> = {
  principal: 'bg-acento text-sobre-acento',
  secundario: 'border border-linha bg-transparent text-texto',
  texto: 'bg-transparent text-acento-txt',
}

export function Botao({ variante, carregando = false, disabled, className = '', children, type = 'button', ...resto }: Props) {
  return (
    <button
      type={type}
      className={`${base} ${porVariante[variante]} ${className}`}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...resto}
    >
      {children}
    </button>
  )
}
