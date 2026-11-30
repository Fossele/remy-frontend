import {
  CaretDown,
  ChatCircle,
  Gear,
  HandCoins,
  House,
  MapPin,
  ShieldCheck,
  UsersThree,
} from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Destination } from '../types'

type AppShellProps = {
  destination: Destination
  onAccount: () => void
  children: ReactNode
}

export function AppShell({ destination, onAccount, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><UsersThree size={22} weight="duotone" /></div>
          Remy
        </div>

        <button className="neighborhood-switcher" type="button" aria-label="Switch neighborhood">
          <div className="location-icon"><MapPin size={18} weight="fill" /></div>
          <div>
            <strong>Bepanda</strong>
            <span>Douala III, Bepanda</span>
          </div>
          <CaretDown size={16} />
        </button>

        <nav className="side-nav" aria-label="Primary navigation">
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/chats">
            <ChatCircle size={21} weight={destination === 'chats' ? 'fill' : 'regular'} /> Chats
          </NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/neighborhood">
            <House size={21} weight={destination === 'neighborhood' ? 'fill' : 'regular'} /> Neighborhood
          </NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/funds">
            <HandCoins size={21} weight={destination === 'funds' ? 'fill' : 'regular'} /> Funds
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="avatar">AM</div>
          <div>
            <strong>Albert Manga</strong>
            <span>Verified member</span>
          </div>
          <button type="button" aria-label="Account settings" onClick={onAccount}><Gear size={20} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <h1>{destination === 'chats' ? 'Chats' : destination === 'neighborhood' ? 'Neighborhood' : 'Funds'}</h1>
          <div className="mobile-brand">
            <div className="brand-mark"><UsersThree size={19} weight="duotone" /></div>
            Remy
          </div>
          <div className="topbar-context">
            <ShieldCheck size={16} weight="fill" />
            <span><strong>Bepanda</strong> · Verified member</span>
          </div>
          <button className="mobile-top-neighborhood" type="button" aria-label="Switch neighborhood"><MapPin size={18} weight="fill" /></button>
        </header>

        {children}

        <nav className="mobile-nav" aria-label="Primary navigation">
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/chats"><ChatCircle size={22} />Chats</NavLink>
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/neighborhood"><House size={22} />Neighborhood</NavLink>
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/funds"><HandCoins size={22} />Funds</NavLink>
        </nav>
      </main>
    </div>
  )
}
