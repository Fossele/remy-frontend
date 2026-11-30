import { Plus } from '@phosphor-icons/react'

export function NeighborhoodView({ onCreateChannel }: { onCreateChannel: () => void }) {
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
          <h2>Bepanda</h2>
          <p>Douala III, Bepanda, near Bepanda Omnisports</p>
          <div style={{ marginTop: 24 }}>
            {members.map(([initials, name, role]) => (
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
            <button className="button primary" type="button" onClick={onCreateChannel}><Plus size={17} /> Create channel</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
