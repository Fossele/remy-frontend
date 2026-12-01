import { PlusIcon } from '@phosphor-icons/react'
import type { Neighborhood } from '../types'

export function NeighborhoodView({ onCreateChannel, neighborhood }: { onCreateChannel: () => void; neighborhood?: Neighborhood }) {
  const members = [
    ['MK', 'Marie Kouam', 'Administrator'],
    ['SE', 'Samuel Etoa', 'Moderator'],
    ['DN', 'David Ngono', 'Verified member'],
    ['FN', 'Flora Njoya', 'Verified member'],
  ]

  return (
    <div className="page-content">
      <div className="neighborhood-page">
        <section className="section-card">
          <h2>{neighborhood?.name ?? 'Bepanda'}</h2>
          <p>{neighborhood?.location ?? 'Douala III, Bepanda, near Bepanda Omnisports'}</p>
          {neighborhood?.description && <p style={{ marginTop: 12 }}>{neighborhood.description}</p>}
          <div style={{ marginTop: 24 }}>
            {neighborhood ? (
              <div className="detail-row">
                <div className="avatar">AM</div>
                <div><strong>You created this neighborhood</strong><span>Verified administrator</span></div>
                <span className="role">Administrator</span>
              </div>
            ) : members.map(([initials, name, role]) => (
              <div className="detail-row" key={name}>
                <div className="avatar">{initials}</div>
                <div><strong>{name}</strong><span>Verified member</span></div>
                <span className="role">{role}</span>
              </div>
            ))}
          </div>
        </section>
        <aside className="section-card">
          <h2>Neighborhood activity</h2>
          <p>5 channels · 124 members</p>
          <div style={{ marginTop: 24 }}>
            <button className="button primary" type="button" onClick={onCreateChannel}><PlusIcon size={17} /> Create channel</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
