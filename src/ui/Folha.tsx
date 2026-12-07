import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  aberta: boolean
  onFechar: () => void
  titulo: string
  children?: ReactNode
}

const EASE = [0.2, 0, 0, 1] as const
const FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Folha que sobe do pé da tela. Diálogo modal: Escape e o véu fecham, o foco fica dentro e volta para quem abriu.
export function Folha({ aberta, onFechar, titulo, children }: Props) {
  const reduz = useReducedMotion() ?? false
  const idTitulo = useId()
  const caixa = useRef<HTMLDivElement>(null)
  const fechar = useRef(onFechar)
  useEffect(() => {
    fechar.current = onFechar
  })

  useEffect(() => {
    if (!aberta) return
    const anterior = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // O foco vai para a própria folha: o leitor de tela anuncia o título e nenhuma tecla é apertada sem querer.
    caixa.current?.focus()

    function tecla(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        fechar.current()
        return
      }
      if (e.key !== 'Tab' || !caixa.current) return
      const lista = [...caixa.current.querySelectorAll<HTMLElement>(FOCAVEIS)]
      if (lista.length === 0) {
        e.preventDefault()
        caixa.current.focus()
        return
      }
      const ini = lista[0]!
      const fim = lista[lista.length - 1]!
      const ativo = document.activeElement
      if (e.shiftKey && (ativo === ini || ativo === caixa.current)) {
        e.preventDefault()
        fim.focus()
      } else if (!e.shiftKey && ativo === fim) {
        e.preventDefault()
        ini.focus()
      }
    }
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
      anterior?.focus()
    }
  }, [aberta])

  const folhaAnim = reduz
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }

  return createPortal(
    <AnimatePresence>
      {aberta && (
        <div className="fixed inset-0 z-30 flex items-end justify-center">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-[rgb(5_20_19/.5)]"
            onClick={() => fechar.current()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
          />
          <motion.div
            ref={caixa}
            role="dialog"
            aria-modal="true"
            aria-labelledby={idTitulo}
            tabIndex={-1}
            {...folhaAnim}
            transition={{ duration: 0.3, ease: EASE }}
            className="relative max-h-[92dvh] w-full max-w-120 overflow-y-auto rounded-t-[28px] bg-sup px-5 pt-3.5 pb-[max(1.375rem,env(safe-area-inset-bottom))] text-texto outline-none"
          >
            <div aria-hidden="true" className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-linha" />
            <h2 id={idTitulo} className="font-serif text-2xl leading-tight">
              {titulo}
            </h2>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
