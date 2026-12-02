import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import type { UseFormRegisterReturn } from 'react-hook-form'

type PasswordFieldProps = {
  id: string
  autoComplete: string
  registration: UseFormRegisterReturn
  error?: string
}

export function PasswordField({ id, autoComplete, registration, error }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="field">
      <label htmlFor={id}>Password</label>
      <div className="password-input">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          {...registration}
        />
        <button
          type="button"
          onClick={() => setShowPassword((shown) => !shown)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
        </button>
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
