import type { RouteObject } from 'react-router'
import { Entrar } from '../features/auth/Entrar'
import { Casca } from './Casca'
import { Protegida } from './Protegida'
import { Provisoria } from './Provisoria'

const tela = (titulo: string) => <Provisoria titulo={titulo} />

// Telas vazias da seção 10 do SDD. As próximas tasks trocam cada elemento.
export const rotas: RouteObject[] = [
  { path: '/entrar', element: <Entrar /> },
  { path: '/comecar', element: tela('Começar') },
  {
    element: <Protegida />,
    children: [
      {
        element: <Casca />,
        children: [
          { path: '/', element: tela('Hoje') },
          { path: '/gasto/novo', element: tela('Novo gasto') },
          { path: '/gasto/:id', element: tela('Gasto') },
          { path: '/dinheiro', element: tela('Dinheiro') },
          { path: '/dinheiro/distribuir', element: tela('Distribuir') },
          { path: '/dinheiro/potes/:id', element: tela('Pote') },
          { path: '/dinheiro/cartoes/:id', element: tela('Cartão') },
          { path: '/dinheiro/fixas', element: tela('Contas fixas') },
          { path: '/dinheiro/entradas', element: tela('Entradas') },
          { path: '/dinheiro/investimento', element: tela('Investimento') },
          { path: '/dinheiro/reserva', element: tela('Reserva') },
          { path: '/dinheiro/historico', element: tela('Histórico') },
          { path: '/rotina', element: tela('Rotina') },
          { path: '/rotina/hoje', element: tela('Rotina de hoje') },
          { path: '/nos-dois', element: tela('Nós dois') },
          { path: '/resumo', element: tela('Resumo da semana') },
          { path: '/ajustes', element: tela('Ajustes') },
        ],
      },
    ],
  },
]
