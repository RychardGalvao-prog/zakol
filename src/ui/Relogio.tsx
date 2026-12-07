import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  caminhoArco,
  duracaoBloco,
  horaEmTexto,
  pontoNoAnel,
  situacaoBloco,
  type BlocoRelogio,
  type TipoBloco,
} from '../domain/relogio'

// Geometria do protótipo aprovado: anel de raio 118 num quadro de 310, com folga para os rótulos.
const C = 155
const R = 118
const ESPESSURA = 18
const FOLGA = 0.04 // horas cortadas em cada ponta para separar arcos vizinhos
const CAIXA = '-12 -12 334 334'
const TEMPO_ROTULO = 2200
const EASE = [0.2, 0, 0, 1] as const

const corPorTipo: Record<TipoBloco, string> = {
  compromisso: 'stroke-texto',
  estudo: 'stroke-texto',
  treino: 'stroke-acento',
  deslocamento: 'stroke-arco-b',
  livre: 'stroke-arco-b',
  'a-dois': 'stroke-arco-dois',
}

type Props = {
  blocos: BlocoRelogio[]
  /** minutos desde a meia-noite */
  agora: number
  /** minutos desde a meia-noite de cada gasto de hoje */
  gastos: number[]
  centro: ReactNode
}

const faixa = (b: BlocoRelogio) => `${horaEmTexto(b.ini)} às ${horaEmTexto(b.fim)}`

function situacao(b: BlocoRelogio, agoraH: number): string {
  const s = situacaoBloco(b, agoraH)
  if (s === 'passado') return b.cumprido ? 'cumprido' : 'não marcado'
  return s === 'agora' ? 'agora' : ''
}

export function Relogio({ blocos, agora, gastos, centro }: Props) {
  const reduz = useReducedMotion() ?? false
  const agoraH = agora / 60
  const [selecionado, setSelecionado] = useState<BlocoRelogio | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function mostrar(b: BlocoRelogio) {
    clearTimeout(timer.current)
    setSelecionado(b)
    timer.current = setTimeout(() => setSelecionado(null), TEMPO_ROTULO)
  }

  function teclar(e: KeyboardEvent, b: BlocoRelogio) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      mostrar(b)
    }
  }

  return (
    <div
      role="group"
      aria-label={`Relógio do dia, agora ${horaEmTexto(agoraH)}`}
      className="relative mx-auto aspect-square w-full max-w-[334px] lg:max-w-[440px]"
    >
      <svg viewBox={CAIXA} className="block size-full" aria-hidden={blocos.length === 0 || undefined}>
        <circle cx={C} cy={C} r={R} fill="none" className="stroke-trilho" strokeWidth={ESPESSURA} />
        <Marcas />
        {blocos.map((b) => (
          <Arco
            key={b.id}
            bloco={b}
            passado={situacaoBloco(b, agoraH) === 'passado'}
            onMostrar={() => mostrar(b)}
            onTecla={(e) => teclar(e, b)}
          />
        ))}
        <g aria-hidden="true">
          {gastos.map((m, i) => (
            <PontoGasto key={`${i}-${m}`} minuto={m} reduz={reduz} />
          ))}
        </g>
        <Ponteiro agora={agoraH} reduz={reduz} />
      </svg>

      <div
        data-testid="centro-relogio"
        aria-live="polite"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <motion.div
          key={selecionado?.id ?? '__centro'}
          initial={{ opacity: 0, y: reduz ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: EASE }}
          className="flex flex-col items-center"
        >
          {selecionado ? (
            <>
              <small className="text-[13px] text-texto2 tabular-nums">{faixa(selecionado)}</small>
              <span className="mt-1 px-14 font-serif text-[30px] leading-[1.1] text-balance">{selecionado.nome}</span>
            </>
          ) : (
            centro
          )}
        </motion.div>
      </div>

      <ul aria-label="Blocos de hoje" className="sr-only">
        {blocos.length === 0 && <li>Nenhum bloco hoje</li>}
        {blocos.map((b) => {
          const s = situacao(b, agoraH)
          return <li key={b.id}>{`${b.nome}, das ${faixa(b)}${s ? `, ${s}` : ''}`}</li>
        })}
      </ul>
    </div>
  )
}

function Marcas() {
  const horas = Array.from({ length: 24 }, (_, h) => h)
  return (
    <g aria-hidden="true">
      {horas.map((h) => {
        const forte = h % 6 === 0
        const [x1, y1] = pontoNoAnel(h, R + 16, C)
        const [x2, y2] = pontoNoAnel(h, R + (forte ? 24 : 20), C)
        return (
          <line
            key={h}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-texto2"
            strokeWidth={forte ? 1.6 : 1}
            opacity={forte ? 0.9 : 0.5}
          />
        )
      })}
      {[0, 6, 12, 18].map((h) => {
        const [x, y] = pontoNoAnel(h, R + 36, C)
        return (
          <text key={h} x={x} y={y + 4} textAnchor="middle" fontSize={11} className="fill-texto2 font-sans">
            {h}h
          </text>
        )
      })}
    </g>
  )
}

type ArcoProps = {
  bloco: BlocoRelogio
  passado: boolean
  onMostrar: () => void
  onTecla: (e: KeyboardEvent) => void
}

function Arco({ bloco, passado, onMostrar, onTecla }: ArcoProps) {
  // A folga entre vizinhos só entra se sobrar arco; senão um bloco curto viraria o anel inteiro.
  const folga = duracaoBloco(bloco) > 2 * FOLGA ? FOLGA : 0
  const d = caminhoArco(bloco.ini + folga, bloco.fim - folga, R, C)
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${bloco.nome}, das ${faixa(bloco)}`}
      className="group cursor-pointer outline-none"
      onClick={onMostrar}
      onKeyDown={onTecla}
    >
      {/* área de toque de 44 px de largura em volta do arco */}
      <path d={d} fill="none" stroke="transparent" strokeWidth={44} />
      {/* anel de foco: borda laranja, folga da cor do fundo, depois o arco */}
      <path
        d={d}
        fill="none"
        className="stroke-acento-txt opacity-0 group-focus-visible:opacity-100"
        strokeWidth={ESPESSURA + 12}
      />
      <path
        d={d}
        fill="none"
        className="stroke-fundo opacity-0 group-focus-visible:opacity-100"
        strokeWidth={ESPESSURA + 7}
      />
      <path
        data-arco=""
        d={d}
        fill="none"
        style={{ opacity: passado ? 0.45 : 1 }}
        className={`${corPorTipo[bloco.tipo]} [stroke-width:18] transition-[stroke-width] duration-200 ease-ponteiro group-hover:[stroke-width:24]`}
      />
    </g>
  )
}

function PontoGasto({ minuto, reduz }: { minuto: number; reduz: boolean }) {
  const [x, y] = pontoNoAnel(minuto / 60, R - 20, C)
  return (
    <motion.circle
      cx={x}
      cy={y}
      className="fill-acento"
      initial={reduz ? { opacity: 0, r: 3.5 } : { r: 0 }}
      animate={{ opacity: 1, r: 3.5 }}
      transition={{ duration: 0.3, ease: EASE }}
    />
  )
}

function Ponteiro({ agora, reduz }: { agora: number; reduz: boolean }) {
  const hora = useMotionValue(agora)

  useEffect(() => {
    // Na virada da meia-noite o ponteiro pula, em vez de dar a volta para trás.
    if (reduz || Math.abs(agora - hora.get()) > 12) {
      hora.set(agora)
      return
    }
    const c = animate(hora, agora, { duration: 0.6, ease: EASE })
    return () => c.stop()
  }, [agora, reduz, hora])

  const px = useTransform(hora, (h) => pontoNoAnel(h, R, C)[0])
  const py = useTransform(hora, (h) => pontoNoAnel(h, R, C)[1])
  const lx = useTransform(hora, (h) => pontoNoAnel(h, R - 30, C)[0])
  const ly = useTransform(hora, (h) => pontoNoAnel(h, R - 30, C)[1])

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <motion.line x1={C} y1={C} x2={lx} y2={ly} className="stroke-acento" strokeWidth={1.5} opacity={0.35} />
      <motion.circle cx={px} cy={py} r={11} className="fill-fundo stroke-acento" strokeWidth={3.5} />
    </g>
  )
}
