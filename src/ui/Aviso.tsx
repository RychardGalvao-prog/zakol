import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useSyncExternalStore } from 'react'

type Aviso = { id: number; texto: string; desfazer?: () => void }

const DURACAO = 5000
let atual: Aviso | null = null
let proximoId = 1
const ouvintes = new Set<() => void>()

function publicar(a: Aviso | null) {
  atual = a
  for (const o of ouvintes) o()
}

/** Mostra um aviso no pé da tela por 5 s. Um aviso novo substitui o anterior. */
export function avisar(texto: string, opcoes: { desfazer?: () => void } = {}): void {
  publicar({ id: proximoId++, texto, desfazer: opcoes.desfazer })
}

function assinar(o: () => void) {
  ouvintes.add(o)
  return () => {
    ouvintes.delete(o)
  }
}

const EASE = [0.2, 0, 0, 1] as const

/** Montado uma vez na casca. */
export function AvisoHost() {
  const aviso = useSyncExternalStore(assinar, () => atual)
  const reduz = useReducedMotion() ?? false
  const pausado = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  function agendar() {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (!pausado.current) publicar(null)
    }, DURACAO)
  }

  useEffect(() => {
    // Aviso novo começa sem pausa: o anterior pode ter saído com o mouse ou o foco em cima,
    // e aí pointerleave e blur nunca chegam.
    pausado.current = false
    if (!aviso) return
    agendar()
    return () => clearTimeout(timer.current)
  }, [aviso])

  // Sai da tela junto com o componente, para não sobrar aviso velho num teste ou numa troca de casca.
  useEffect(() => () => publicar(null), [])

  // Enquanto o dedo, o mouse ou o foco estão no aviso, ele não some.
  const pausar = () => {
    pausado.current = true
    clearTimeout(timer.current)
  }
  const retomar = () => {
    pausado.current = false
    if (atual) agendar()
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-5 bottom-[calc(9.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-110 justify-center lg:bottom-8"
    >
      <AnimatePresence mode="popLayout">
        {aviso && (
          <motion.div
            key={aviso.id}
            initial={{ opacity: 0, y: reduz ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduz ? 0 : 10 }}
            transition={{ duration: 0.22, ease: EASE }}
            onPointerEnter={pausar}
            onPointerLeave={retomar}
            onFocus={pausar}
            onBlur={retomar}
            className="pointer-events-auto flex min-h-13 w-full items-center justify-between gap-3 rounded-2xl bg-texto py-1 pr-1.5 pl-4 text-sm text-fundo"
          >
            <span>{aviso.texto}</span>
            {aviso.desfazer && (
              <button
                type="button"
                onClick={() => {
                  aviso.desfazer?.()
                  publicar(null)
                }}
                className="min-h-11 shrink-0 rounded-xl px-3 font-bold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-fundo"
              >
                Desfazer
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
