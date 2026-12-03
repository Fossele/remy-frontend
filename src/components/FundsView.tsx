import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { HandCoinsIcon } from '@phosphor-icons/react'
import { api } from '../api'
import { FinancialForm, FundCreateForm, Modal } from './AppModals'
import { getErrorMessage } from '../features/auth/authService'
import type {
  CreateFundPayload,
  CreateWithdrawalPayload,
  PayoutDetails,
  ProjectFund,
  WithdrawalRequest,
} from '../types'

type FundsViewProps = {
  neighborhoodId: string
}

type FinancialAction = { type: 'contribute' | 'withdraw'; fund: ProjectFund } | null

function getFundsError(error: unknown, fallback: string, forbiddenMessage: string) {
  return axios.isAxiosError(error) && error.response?.status === 403
    ? forbiddenMessage
    : getErrorMessage(error, fallback)
}

function formatAmount(amount: number) {
  return amount.toLocaleString('en-US')
}

function withdrawalUrl(neighborhoodId: string, fundId: string) {
  return `/api/neighborhoods/${encodeURIComponent(neighborhoodId)}/funds/${encodeURIComponent(fundId)}/withdrawals`
}

function WithdrawalManager({ neighborhoodId, fund, onClose }: {
  neighborhoodId: string
  fund: ProjectFund
  onClose: () => void
}) {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [createError, setCreateError] = useState('')
  const [payoutDetails, setPayoutDetails] = useState<Record<string, PayoutDetails>>({})
  const [manualId, setManualId] = useState('')
  const [receiptReference, setReceiptReference] = useState('')
  const [busyId, setBusyId] = useState('')
  const url = withdrawalUrl(neighborhoodId, fund.id)

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const { data } = await api.get<WithdrawalRequest[]>(url)
      setRequests(data)
    } catch (error) {
      setLoadError(getFundsError(
        error,
        'We couldn’t load withdrawal requests. Try again.',
        'Only verified neighborhood members can view withdrawal requests.',
      ))
    } finally {
      setLoading(false)
    }
  }, [url])

  useEffect(() => {
    let active = true
    api.get<WithdrawalRequest[]>(url)
      .then(({ data }) => {
        if (active) setRequests(data)
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getFundsError(
            error,
            'We couldn’t load withdrawal requests. Try again.',
            'Only verified neighborhood members can view withdrawal requests.',
          ))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [url])

  const createRequest = async (values: CreateWithdrawalPayload) => {
    setCreateError('')
    try {
      const payload: CreateWithdrawalPayload = {
        ...values,
        beneficiaryMedium: values.beneficiaryMedium || undefined,
      }
      await api.post<WithdrawalRequest>(url, payload)
      setCreateOpen(false)
      await loadRequests()
    } catch (error) {
      setCreateError(getFundsError(
        error,
        'We couldn’t submit this withdrawal request. Check the details and available balance.',
        'Only verified neighborhood members can request a withdrawal.',
      ))
    }
  }

  const runAction = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id)
    setActionError('')
    try {
      await action()
      await loadRequests()
    } catch (error) {
      setActionError(getFundsError(error, 'That withdrawal action failed. Try again.', 'You are not authorized to perform that action.'))
    } finally {
      setBusyId('')
    }
  }

  const getPayoutDetails = (request: WithdrawalRequest) => runAction(request.id, async () => {
    const { data } = await api.get<PayoutDetails>(`${url}/${encodeURIComponent(request.id)}/payout-details`)
    setPayoutDetails((current) => ({ ...current, [request.id]: data }))
  })

  const submitDecision = (request: WithdrawalRequest, approved: boolean) => runAction(request.id, () =>
    api.post(`${url}/${encodeURIComponent(request.id)}/approvals`, { approved }),
  )

  const initiatePayout = (request: WithdrawalRequest) => runAction(request.id, () =>
    api.post(`${url}/${encodeURIComponent(request.id)}/payouts`),
  )

  const refreshPayout = (request: WithdrawalRequest) => runAction(request.id, async () => {
    const { data } = await api.get<WithdrawalRequest>(`${url}/${encodeURIComponent(request.id)}`)
    setRequests((current) => current.map((item) => item.id === request.id ? data : item))
  })

  const completeManually = (request: WithdrawalRequest) => runAction(request.id, async () => {
    await api.post(`${url}/${encodeURIComponent(request.id)}/complete`, { receiptReference: receiptReference.trim() })
    setManualId('')
    setReceiptReference('')
  })

  const pendingPayoutIds = requests
    .filter((request) => request.status === 'PAYOUT_INITIATING' || request.status === 'PAYOUT_PENDING')
    .map((request) => request.id)
    .join(',')

  useEffect(() => {
    if (!pendingPayoutIds) return
    const ids = pendingPayoutIds.split(',')
    const interval = window.setInterval(() => {
      ids.forEach((id) => {
        void api.get<WithdrawalRequest>(`${url}/${encodeURIComponent(id)}`)
          .then(({ data }) => {
            setRequests((current) => current.map((request) => request.id === id ? data : request))
          })
          .catch((error: unknown) => {
            setActionError(getFundsError(error, 'Couldn’t refresh a payout status.', 'You are not authorized to view this payout.'))
          })
      })
    }, 10_000)
    return () => window.clearInterval(interval)
  }, [pendingPayoutIds, url])

  return (
    <div>
      {actionError && <p className="mb-3 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{actionError}</p>}
      {createOpen ? (
        <FinancialForm
          type="withdraw"
          onSubmit={createRequest}
          onClose={() => setCreateOpen(false)}
          errorMessage={createError}
        />
      ) : (
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm text-[#806f61]">Available balance: {formatAmount(fund.availableAmount)} XAF</p>
          <button className="button primary" type="button" onClick={() => { setCreateError(''); setCreateOpen(true) }}>Request withdrawal</button>
        </div>
      )}

      <h3 className="mb-3 font-bold">Withdrawal requests</h3>
      {loading && <p role="status">Loading withdrawal requests…</p>}
      {loadError && (
        <div role="alert" className="rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]">
          {loadError}
          <button className="button ml-2" type="button" onClick={() => void loadRequests()}>Retry</button>
        </div>
      )}
      {!loading && !loadError && requests.length === 0 && <p className="text-sm text-[#806f61]">No withdrawal requests yet.</p>}

      <div className="max-h-[45vh] space-y-3 overflow-y-auto">
        {requests.map((request) => {
          const details = payoutDetails[request.id]
          return (
            <section key={request.id} className="rounded-xl border border-[#eadbc4] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <strong>{formatAmount(request.amount)} XAF · {request.status.replaceAll('_', ' ')}</strong>
                  <p className="mt-1 text-sm text-[#806f61]">{request.purpose}</p>
                  <p className="mt-1 text-xs text-[#806f61]">
                    {request.beneficiaryName} · {request.beneficiaryPhone} · {request.approvalsReceived}/{request.requiredApprovals} approvals
                  </p>
                  {request.receiptReference && <p className="mt-1 text-xs">Receipt: {request.receiptReference}</p>}
                </div>
                <button className="button" type="button" disabled={busyId === request.id} onClick={() => void refreshPayout(request)}>Refresh status</button>
              </div>

              {request.status === 'PENDING' && !details && (
                <button className="button mt-3" type="button" disabled={busyId === request.id} onClick={() => void getPayoutDetails(request)}>
                  Review payout details
                </button>
              )}
              {details && request.status === 'PENDING' && (
                <div className="mt-3 rounded-lg bg-[#fffaf2] p-3 text-sm">
                  <p>{details.beneficiaryName} · {details.beneficiaryPhone} · {details.beneficiaryMedium ?? 'Payout method not specified'}</p>
                  <div className="mt-3 flex gap-2">
                    <button className="button primary" type="button" disabled={busyId === request.id} onClick={() => void submitDecision(request, true)}>Approve</button>
                    <button className="button" type="button" disabled={busyId === request.id} onClick={() => void submitDecision(request, false)}>Reject</button>
                  </div>
                </div>
              )}
              {request.status === 'APPROVED' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="button primary" type="button" disabled={busyId === request.id} onClick={() => void initiatePayout(request)}>
                    Initiate Fapshi payout
                  </button>
                  <button className="button" type="button" disabled={busyId === request.id} onClick={() => {
                    setManualId(manualId === request.id ? '' : request.id)
                    setReceiptReference('')
                  }}>
                    Record external payment
                  </button>
                </div>
              )}
              {manualId === request.id && request.status === 'APPROVED' && (
                <form className="mt-3 flex flex-wrap gap-2" onSubmit={(event) => {
                  event.preventDefault()
                  if (receiptReference.trim()) void completeManually(request)
                }}>
                  <input
                    className="min-w-0 flex-1 rounded-lg border border-[#eadbc4] px-3"
                    aria-label="External payment receipt reference"
                    placeholder="Receipt or transfer reference"
                    required
                    value={receiptReference}
                    onChange={(event) => setReceiptReference(event.target.value)}
                  />
                  <button className="button primary" type="submit" disabled={!receiptReference.trim() || busyId === request.id}>Record as paid</button>
                </form>
              )}
              {(request.status === 'PAYOUT_INITIATING' || request.status === 'PAYOUT_PENDING') && (
                <p className="mt-3 text-sm text-[#806f61]">Payout is processing. Status updates are provided by Fapshi reconciliation.</p>
              )}
            </section>
          )
        })}
      </div>

      <div className="modal-actions">
        <button className="button" type="button" onClick={onClose}>Close</button>
      </div>
    </div>
  )
}

export function FundsView({ neighborhoodId }: FundsViewProps) {
  const [funds, setFunds] = useState<ProjectFund[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [createError, setCreateError] = useState('')
  const [action, setAction] = useState<FinancialAction>(null)
  const [actionError, setActionError] = useState('')
  const fundsUrl = `/api/neighborhoods/${encodeURIComponent(neighborhoodId)}/funds`

  const loadFunds = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const { data } = await api.get<ProjectFund[]>(fundsUrl)
      setFunds(data)
    } catch (error) {
      setLoadError(getFundsError(
        error,
        'We couldn’t load community funds. Try again.',
        'Only verified neighborhood members can view funds.',
      ))
    } finally {
      setLoading(false)
    }
  }, [fundsUrl])

  useEffect(() => {
    let active = true
    api.get<ProjectFund[]>(fundsUrl)
      .then(({ data }) => {
        if (active) setFunds(data)
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getFundsError(
            error,
            'We couldn’t load community funds. Try again.',
            'Only verified neighborhood members can view funds.',
          ))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [fundsUrl])

  const createFund = async (values: CreateFundPayload) => {
    setCreateError('')
    try {
      await api.post<ProjectFund>(fundsUrl, values)
      setCreateOpen(false)
      await loadFunds()
    } catch (error) {
      setCreateError(getFundsError(
        error,
        'We couldn’t create this fund. Check the details and try again.',
        'Only verified moderators and administrators can create funds.',
      ))
    }
  }

  const contribute = async (values: CreateWithdrawalPayload) => {
    if (!action || action.type !== 'contribute') return
    setActionError('')
    try {
      const { data } = await api.post<{ paymentLink: string }>(
        `${fundsUrl}/${encodeURIComponent(action.fund.id)}/contributions`,
        { amount: values.amount },
      )
      const paymentLink = new URL(data.paymentLink)
      if (paymentLink.protocol !== 'https:' && paymentLink.hostname !== 'localhost') {
        throw new Error('Invalid payment link')
      }
      window.location.assign(paymentLink.toString())
    } catch (error) {
      setActionError(getFundsError(error, 'We couldn’t start this contribution. Try again.', 'Only verified neighborhood members can contribute.'))
    }
  }

  const closeAction = () => {
    setAction(null)
    setActionError('')
  }

  return (
    <div className="page-content">
      <div className="mb-5 flex justify-end">
        <button className="button primary" type="button" onClick={() => { setCreateError(''); setCreateOpen(true) }}>
          Create fund
        </button>
      </div>

      {loading && <p role="status">Loading community funds…</p>}
      {loadError && (
        <div className="mb-5 rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-5" role="alert">
          <p>{loadError}</p>
          <button className="button mt-3" type="button" onClick={() => void loadFunds()}>Try again</button>
        </div>
      )}
      {!loading && !loadError && funds.length === 0 && (
        <div className="mb-5 rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-5">
          <h2 className="font-bold">No community funds yet</h2>
          <p className="mt-1 text-sm text-[#806f61]">Create a fund for a neighborhood project.</p>
        </div>
      )}

      <div className="page-grid">
        {funds.map((fund) => (
          <section className="section-card fund-card" key={fund.id}>
            <div className="fund-icon"><HandCoinsIcon size={22} weight="duotone" /></div>
            <h2>{fund.name}</h2>
            <p>{fund.description}</p>
            <div className="balance">{formatAmount(fund.availableAmount)} <span style={{ fontSize: 12 }}>XAF</span></div>
            <div className="balance-label">Available balance</div>
            <p className="mt-2 text-xs text-[#806f61]">
              Contributions {formatAmount(fund.contributedAmount)} XAF · Reserved {formatAmount(fund.reservedAmount)} XAF
            </p>
            {fund.targetAmount && fund.targetAmount > 0 && (
              <>
                <div className="progress">
                  <span style={{ width: `${Math.min(100, Math.round((fund.contributedAmount / fund.targetAmount) * 100))}%` }} />
                </div>
                <div className="balance-label">
                  {formatAmount(fund.contributedAmount)} of {formatAmount(fund.targetAmount)} XAF
                </div>
              </>
            )}
            <div className="fund-actions">
              <button className="button primary" type="button" onClick={() => { setAction({ type: 'contribute', fund }); setActionError('') }}>Contribute</button>
              <button className="button" type="button" onClick={() => { setAction({ type: 'withdraw', fund }); setActionError('') }}>Withdraw</button>
            </div>
          </section>
        ))}
      </div>

      {createOpen && (
        <Modal title="Create community fund" onClose={() => setCreateOpen(false)}>
          <FundCreateForm
            onSubmit={createFund}
            onClose={() => setCreateOpen(false)}
            errorMessage={createError}
          />
        </Modal>
      )}
      {action && (
        <Modal
          title={action.type === 'contribute' ? `Contribute to ${action.fund.name}` : `Withdraw from ${action.fund.name}`}
          onClose={closeAction}
        >
          {action.type === 'contribute' ? (
            <FinancialForm type="contribute" onSubmit={contribute} onClose={closeAction} errorMessage={actionError} />
          ) : (
            <WithdrawalManager neighborhoodId={neighborhoodId} fund={action.fund} onClose={closeAction} />
          )}
        </Modal>
      )}
    </div>
  )
}
