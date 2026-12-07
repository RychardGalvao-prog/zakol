type Props = { className?: string }

/** Bloco de carregamento. Quem usa marca o contêiner com aria-busy e um rótulo "Carregando". */
export function Esqueleto({ className = '' }: Props) {
  return <div aria-hidden="true" className={`rounded-xl bg-sup2 motion-safe:animate-pulse ${className}`} />
}

/** Lista de carregamento no formato das listas do app (linhas com borda). */
export function EsqueletoLista({ linhas = 3 }: { linhas?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="flex items-center justify-between border-b border-linha py-3">
          <div className="flex flex-col gap-1.5">
            <Esqueleto className="h-4 w-32" />
            <Esqueleto className="h-3 w-20" />
          </div>
          <Esqueleto className="h-4 w-16" />
        </div>
      ))}
    </div>
  )
}
