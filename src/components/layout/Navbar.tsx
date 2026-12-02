import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { usePortalAdmin } from '../../services/portalAdmin'
import './Navbar.css'

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/activities', label: 'Actividades' },
  { to: '/comunicados', label: 'Comunicados' },
  { to: '/members', label: 'Miembros' },
  { to: '/careers', label: 'Carreras' },
  { to: '/documents', label: 'Documentos' },
  { to: '/suggestions', label: 'Buzón' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const admin = usePortalAdmin()
  const [openFor, setOpenFor] = useState<string>()
  const open = openFor === pathname

  useEffect(() => {
    function close(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpenFor(undefined)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])

  return (
    <header className="site-header">
      <nav className="site-navbar" aria-label="Navegación principal">
        <Link to="/" className="site-brand" onClick={() => setOpenFor(undefined)}>
          <img src="/images/NUEVO LOGO.png" alt="" width="52" height="52" />
          <span><strong>FUSCH</strong><small>Federación Universitaria · UNSCH</small></span>
        </Link>
        <button className="site-menu-button" type="button" aria-controls="public-nav" aria-expanded={open}
          onClick={() => setOpenFor(open ? undefined : pathname)}>{open ? 'Cerrar' : 'Menú'}</button>
        <div id="public-nav" className="site-nav-links" data-open={open}>
          {links.map(link => <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpenFor(undefined)}>{link.label}</NavLink>)}
          {admin && <NavLink to="/admin" onClick={() => setOpenFor(undefined)}>Administración</NavLink>}
        </div>
      </nav>
    </header>
  )
}
