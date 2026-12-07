import type { ButtonHTMLAttributes } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Em grupos de escolha (pote, forma de pagamento). Sem a prop, o chip é um botão comum. */
  selecionado?: boolean
}

export function Chip({ selecionado, className = '', type = 'button', children, ...resto }: Props) {
  const escolhido = selecionado === true
  return (
    <button
      type={type}
      aria-pressed={selecionado}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-[160ms] ease-ponteiro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento-txt ${
        escolhido ? 'border-texto bg-texto text-fundo' : 'border-linha bg-transparent text-texto hover:bg-sup'
      } ${className}`}
      {...resto}
    >
      {children}
    </button>
  )
}
