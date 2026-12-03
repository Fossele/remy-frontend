import { useForm } from 'react-hook-form'
import { XIcon } from '@phosphor-icons/react'
import type { CreateChannelPayload, CreateFundPayload, CreateWithdrawalPayload } from '../types'

type ModalProps = {
  title: string
  onClose: () => void
  children: React.ReactNode
}

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close"><XIcon size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

type FinancialFormValues = CreateWithdrawalPayload

export function FinancialForm({
  type,
  onSubmit,
  onClose,
  errorMessage,
}: {
  type: 'contribute' | 'withdraw'
  onSubmit: (values: FinancialFormValues) => Promise<void>
  onClose: () => void
  errorMessage: string
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FinancialFormValues>()
  const submit = handleSubmit(onSubmit)
  return (
    <form onSubmit={submit}>
      {errorMessage && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{errorMessage}</p>}
      <div className="field">
        <label htmlFor={`${type}-amount`}>Amount (XAF)</label>
        <input id={`${type}-amount`} type="number" min={type === 'contribute' ? 100 : 1} step="1" {...register('amount', {
          required: 'Enter an amount',
          valueAsNumber: true,
          min: {
            value: type === 'contribute' ? 100 : 1,
            message: `Amount must be at least ${type === 'contribute' ? 100 : 1} XAF`,
          },
          validate: (value) => Number.isInteger(value) || 'Enter a whole amount in XAF',
        })} />
        {errors.amount && <span className="field-error">{errors.amount.message}</span>}
      </div>
      {type === 'withdraw' && (
        <>
          <div className="field">
            <label htmlFor="withdraw-purpose">Purpose</label>
            <textarea id="withdraw-purpose" {...register('purpose', { required: 'Purpose is required' })} />
            {errors.purpose && <span className="field-error">{errors.purpose.message}</span>}
          </div>
          <div className="field">
            <label htmlFor="withdraw-beneficiary">Beneficiary name</label>
            <input id="withdraw-beneficiary" {...register('beneficiaryName', { required: 'Beneficiary name is required' })} />
            {errors.beneficiaryName && <span className="field-error">{errors.beneficiaryName.message}</span>}
          </div>
          <div className="field">
            <label htmlFor="withdraw-phone">Cameroon mobile number</label>
            <input id="withdraw-phone" inputMode="numeric" placeholder="670000000" {...register('beneficiaryPhone', {
              required: 'Phone number is required',
              pattern: { value: /^[0-9]{9}$/, message: 'Use 9 digits without +237' },
            })} />
            {errors.beneficiaryPhone && <span className="field-error">{errors.beneficiaryPhone.message}</span>}
          </div>
          <div className="field">
            <label htmlFor="withdraw-medium">Payout method (optional)</label>
            <select id="withdraw-medium" {...register('beneficiaryMedium')}>
              <option value="">Not specified</option>
              <option value="mobile money">Mobile money</option>
              <option value="orange money">Orange money</option>
            </select>
          </div>
        </>
      )}
      <div className="modal-actions">
        <button className="button" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : type === 'contribute' ? 'Continue to payment' : 'Submit withdrawal request'}
        </button>
      </div>
    </form>
  )
}

export function FundCreateForm({
  onSubmit,
  onClose,
  errorMessage,
}: {
  onSubmit: (values: CreateFundPayload) => Promise<void>
  onClose: () => void
  errorMessage: string
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<CreateFundPayload>()
  const submit = handleSubmit(onSubmit)

  return (
    <form onSubmit={submit}>
      {errorMessage && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{errorMessage}</p>}
      <div className="field">
        <label htmlFor="fund-name">Fund name</label>
        <input id="fund-name" {...register('name', {
          required: 'Enter a fund name',
          validate: (value) => value.trim().length > 0 || 'Enter a fund name',
          setValueAs: (value: string) => value.trim(),
        })} />
        {errors.name && <span className="field-error">{errors.name.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="fund-description">Description</label>
        <textarea id="fund-description" {...register('description', {
          required: 'Enter a description',
          validate: (value) => value.trim().length > 0 || 'Enter a description',
          setValueAs: (value: string) => value.trim(),
        })} />
        {errors.description && <span className="field-error">{errors.description.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="fund-target">Target amount (XAF, optional)</label>
        <input id="fund-target" type="number" min="1" step="1" {...register('targetAmount', {
          setValueAs: (value: string) => value === '' ? undefined : Number(value),
          min: { value: 1, message: 'Target amount must be at least 1 XAF' },
        })} />
        {errors.targetAmount && <span className="field-error">{errors.targetAmount.message}</span>}
      </div>
      <div className="modal-actions">
        <button className="button" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create fund'}
        </button>
      </div>
    </form>
  )
}

type ChannelFormValues = CreateChannelPayload

export function ChannelForm({
  onSubmit,
  onClose,
  errorMessage,
}: {
  onSubmit: (values: ChannelFormValues) => Promise<void>
  onClose: () => void
  errorMessage: string
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ChannelFormValues>()
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {errorMessage && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{errorMessage}</p>}
      <div className="field">
        <label htmlFor="channel-name">Channel name</label>
        <input id="channel-name" placeholder="e.g. Safety Alerts" {...register('name', { required: 'Enter a channel name' })} />
        {errors.name && <span className="field-error">{errors.name.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="channel-description">Description</label>
        <textarea id="channel-description" placeholder="What is this channel for?" {...register('description', { required: 'Enter a description' })} />
        {errors.description && <span className="field-error">{errors.description.message}</span>}
      </div>
      <div className="field">
        <label htmlFor="channel-category">Category</label>
        <select id="channel-category" {...register('category')}>
          <option value="GENERAL">General</option>
          <option value="SAFETY">Safety</option>
          <option value="LOST_FOUND">Lost & found</option>
          <option value="EMERGENCY">Emergency</option>
          <option value="EVENTS">Events</option>
          <option value="MARKETPLACE">Marketplace</option>
        </select>
      </div>
      <div className="modal-actions">
        <button className="button" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create channel'}</button>
      </div>
    </form>
  )
}
