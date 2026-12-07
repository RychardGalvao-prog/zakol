import { aplicarTema } from './tema'

afterEach(() => {
  document.documentElement.removeAttribute('data-tema')
})

test('claro e escuro marcam o html', () => {
  aplicarTema('claro')
  expect(document.documentElement.dataset.tema).toBe('claro')
  aplicarTema('escuro')
  expect(document.documentElement.dataset.tema).toBe('escuro')
})

test('sistema remove a marca', () => {
  aplicarTema('claro')
  aplicarTema('sistema')
  expect(document.documentElement).not.toHaveAttribute('data-tema')
})
