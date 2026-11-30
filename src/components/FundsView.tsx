import { HouseIcon, ShieldCheckIcon,  UsersThreeIcon } from '@phosphor-icons/react'

type FundsViewProps = {
  onContribute: () => void
  onWithdraw: () => void
}

export function FundsView({ onContribute, onWithdraw }: FundsViewProps) {
  const funds = [
    { name: 'Road repair', purpose: 'Gravel and drainage work for the Bepanda access road.', balance: '214,500', progress: '43%', icon: <HouseIcon size={22} weight="duotone" /> },
    { name: 'Community lighting', purpose: 'Solar lights for the market entrance and side streets.', balance: '86,000', progress: '68%', icon: <ShieldCheckIcon size={22} weight="duotone" /> },
    { name: 'School supplies', purpose: 'Books and basic supplies for neighborhood students.', balance: '142,250', progress: '57%', icon: <UsersThreeIcon size={22} weight="duotone" /> },
  ]

  return (
    <div className="page-content">
      <div className="page-grid">
        {funds.map((fund) => (
          <section className="section-card fund-card" key={fund.name}>
            <div className="fund-icon">{fund.icon}</div>
            <h2>{fund.name}</h2>
            <p>{fund.purpose}</p>
            <div className="balance">{fund.balance} <span style={{ fontSize: 12 }}>XAF</span></div>
            <div className="balance-label">Available balance</div>
            <div className="progress"><span style={{ width: fund.progress }} /></div>
            <div className="fund-actions">
              <button className="button primary" type="button" onClick={onContribute}>Contribute</button>
              <button className="button" type="button" onClick={onWithdraw}>Withdraw</button>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
