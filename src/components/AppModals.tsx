import { useForm } from 'react-hook-form'
import { SignOutIcon, XIcon } from '@phosphor-icons/react'

export type ModalType = 'auth' | 'contribute' | 'withdraw' | null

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

type AuthFormValues = {
  name?: string
  email?: string
  username: string
  password: string
}

export function AuthForm({ mode, setMode, onClose }: { mode: 'signin' | 'register'; setMode: (mode: 'signin' | 'register') => void; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthFormValues>()
  const submit = handleSubmit(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    onClose()
  })
  return (
    <form onSubmit={submit}>
      {mode === 'register' && <div className="field"><label>Name</label><input {...register('name', { required: 'Name is required' })} /><span className="field-error">{errors.name?.message}</span></div>}
      <div className="field"><label>Username</label><input {...register('username', { required: 'Username is required' })} /><span className="field-error">{errors.username?.message}</span></div>
      {mode === 'register' && <div className="field"><label>Email</label><input type="email" {...register('email', { required: 'Email is required' })} /><span className="field-error">{errors.email?.message}</span></div>}
      <div className="field"><label>Password</label><input type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Use at least 8 characters' } })} /><span className="field-error">{errors.password?.message}</span></div>
      <div className="modal-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="button" type="button" onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}>
          {mode === 'signin' ? 'Create account' : 'Back to sign in'}
        </button>
        <button className="button primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
      </div>
      <button type="button" onClick={onClose} style={{ border: 0, background: 'transparent', color: '#806f61', marginTop: 12, width: '100%', minHeight: 44 }}><SignOutIcon size={16} /> Sign out</button>
    </form>
  )
}

type FinancialFormValues = { amount: number; purpose?: string; beneficiaryName?: string; beneficiaryPhone?: string }

export function FinancialForm({ type, onClose }: { type: 'contribute' | 'withdraw'; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FinancialFormValues>()
  const submit = handleSubmit(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    onClose()
  })
  return (
    <form onSubmit={submit}>
      <div className="field">
        <label>Amount (XAF)</label>
        <input type="number" {...register('amount', { required: 'Enter an amount', min: type === 'contribute' ? 100 : 100 })} />
        <span className="field-error">{errors.amount?.message}</span>
      </div>
      {type === 'withdraw' && (
        <>
          <div className="field"><label>Purpose</label><textarea {...register('purpose', { required: 'Purpose is required' })} /><span className="field-error">{errors.purpose?.message}</span></div>
          <div className="field"><label>Beneficiary name</label><input {...register('beneficiaryName', { required: 'Beneficiary name is required' })} /><span className="field-error">{errors.beneficiaryName?.message}</span></div>
          <div className="field"><label>Cameroon mobile number</label><input inputMode="numeric" placeholder="670000000" {...register('beneficiaryPhone', { required: 'Phone number is required', pattern: { value: /^[0-9]{9}$/, message: 'Use 9 digits without +237' } })} /><span className="field-error">{errors.beneficiaryPhone?.message}</span></div>
        </>
      )}
      <div className="modal-actions">
        <button className="button" type="button" onClick={onClose}>Cancel</button>
        <button className="button primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : type === 'contribute' ? 'Continue to payment' : 'Review request'}
        </button>
      </div>
    </form>
  )
}

export function ChannelForm({ onClose }: { onClose: () => void }) {
  return (
    <>
      <div className="field"><label>Channel name</label><input placeholder="e.g. Safety Alerts" /></div>
      <div className="field"><label>Description</label><textarea placeholder="What is this channel for?" /></div>
      <div className="field"><label>Category</label><select><option>GENERAL</option><option>SAFETY</option><option>LOST_FOUND</option><option>EMERGENCY</option><option>EVENTS</option><option>MARKETPLACE</option></select></div>
      <div className="modal-actions"><button className="button" type="button" onClick={onClose}>Cancel</button><button className="button primary" type="button" onClick={onClose}>Create channel</button></div>
    </>
  )
}
