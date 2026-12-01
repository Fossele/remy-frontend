import {
  CaretDownIcon,
  ChatCircleIcon,
  GearIcon,
  HandCoinsIcon,
  HouseIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Destination, Neighborhood } from '../types'

type AppShellProps = {
  destination: Destination
  neighborhood?: Pick<Neighborhood, 'name' | 'location'>
  onAccount: () => void
  children: ReactNode
}

export function AppShell({ destination, neighborhood, onAccount, children }: AppShellProps) {
  const neighborhoodName = neighborhood?.name ?? 'Bepanda'
  const neighborhoodLocation = neighborhood?.location ?? 'Douala III, Bepanda'
  const memberRole = neighborhood ? 'Verified administrator' : 'Verified member'
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><UsersThreeIcon size={22} weight="duotone" /></div>
          Remy
        </div>

        <button className="neighborhood-switcher" type="button" aria-label="Switch neighborhood">
          <div className="location-icon"><MapPinIcon size={18} weight="fill" /></div>
          <div>
            <strong>{neighborhoodName}</strong>
            <span>{neighborhoodLocation}</span>
          </div>
          <CaretDownIcon size={16} />
        </button>

        <nav className="side-nav" aria-label="Primary navigation">
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/chats">
            <ChatCircleIcon size={21} weight={destination === 'chats' ? 'fill' : 'regular'} /> Chats
          </NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/neighborhood">
            <HouseIcon size={21} weight={destination === 'neighborhood' ? 'fill' : 'regular'} /> Neighborhood
          </NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} to="/funds">
            <HandCoinsIcon size={21} weight={destination === 'funds' ? 'fill' : 'regular'} /> Funds
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="avatar">AM</div>
          <div>
            <strong>Albert Manga</strong>
            <span>{memberRole}</span>
          </div>
          <button type="button" aria-label="Account settings" onClick={onAccount}><GearIcon size={20} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <h1>{destination === 'chats' ? 'Chats' : destination === 'neighborhood' ? 'Neighborhood' : 'Funds'}</h1>
          <div className="mobile-brand">
            <div className="brand-mark"><UsersThreeIcon size={19} weight="duotone" /></div>
            Remy
          </div>
          <div className="topbar-context">
            <ShieldCheckIcon size={16} weight="fill" />
            <span><strong>{neighborhoodName}</strong> · {memberRole}</span>
          </div>
          <button className="mobile-top-neighborhood" type="button" aria-label="Switch neighborhood"><MapPinIcon size={18} weight="fill" /></button>
        </header>

        {children}

        <nav className="mobile-nav" aria-label="Primary navigation">
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/chats"><ChatCircleIcon size={22} />Chats</NavLink>
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/neighborhood"><HouseIcon size={22} />Neighborhood</NavLink>
          <NavLink className={({ isActive }) => isActive ? 'active' : ''} to="/funds"><HandCoinsIcon size={22} />Funds</NavLink>
        </nav>
      </main>
    </div>
  )
}
