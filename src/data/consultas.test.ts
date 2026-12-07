import { ehSessaoExpirada } from './consultas'

test.each([
  [{ status: 401, message: 'x' }, true],
  [{ code: 'PGRST301', message: 'x' }, true],
  [{ code: 'PGRST303', message: 'x' }, true],
  [{ message: 'JWT expired' }, true],
  [new Error('jwt expired'), true],
  [{ status: 500, message: 'boom' }, false],
  [new TypeError('Failed to fetch'), false],
  [null, false],
  ['texto', false],
])('ehSessaoExpirada(%j) = %s', (erro, esperado) => {
  expect(ehSessaoExpirada(erro)).toBe(esperado)
})
