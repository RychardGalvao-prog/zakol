import { CalendarCheck, Heart, House, Wallet, type Icon as PhosphorIcon } from '@phosphor-icons/react'

export type Modulo = {
  id: 'hoje' | 'dinheiro' | 'rotina' | 'nos-dois'
  rotulo: string
  caminho: string
  icone: PhosphorIcon
}

export const MODULOS: Modulo[] = [
  { id: 'hoje', rotulo: 'Hoje', caminho: '/', icone: House },
  { id: 'dinheiro', rotulo: 'Dinheiro', caminho: '/dinheiro', icone: Wallet },
  { id: 'rotina', rotulo: 'Rotina', caminho: '/rotina', icone: CalendarCheck },
  { id: 'nos-dois', rotulo: 'Nós dois', caminho: '/nos-dois', icone: Heart },
]
