export type Tema = 'sistema' | 'claro' | 'escuro'

export function aplicarTema(t: Tema): void {
  const raiz = document.documentElement
  if (t === 'sistema') raiz.removeAttribute('data-tema')
  else raiz.dataset.tema = t
}
