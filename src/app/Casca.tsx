import { NavLink, Outlet } from 'react-router'
import { AvisoHost } from '../ui/Aviso'
import { MODULOS } from './modulos'

export function Casca() {
  return (
    <div className="min-h-dvh bg-fundo text-texto lg:flex">
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-linha bg-fundo px-2 pt-2 pb-4 lg:static lg:inset-auto lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:justify-start lg:gap-1 lg:border-t-0 lg:border-r lg:px-4 lg:py-8"
      >
        <span className="mb-6 hidden px-3 font-serif text-3xl lg:block">Zakol</span>
        {MODULOS.map(({ id, rotulo, caminho, icone: Icone }) => (
          <NavLink
            key={id}
            to={caminho}
            end={caminho === '/'}
            className={({ isActive }) =>
              `flex min-h-12 min-w-16 flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-medium transition-colors duration-[160ms] ease-ponteiro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acento-txt lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-base ${
                isActive ? 'text-texto' : 'text-texto2'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icone size={24} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
                {rotulo}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <main className="mx-auto w-full max-w-120 px-5 pt-6 pb-28 lg:max-w-none lg:flex-1 lg:px-12 lg:pb-12">
        <Outlet />
      </main>
      <AvisoHost />
    </div>
  )
}
