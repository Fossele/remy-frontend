import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import type { RegisterPayload } from './authService'
import { PasswordField } from './PasswordField'

type RegisterFormProps = {
  onSubmit: (values: RegisterPayload) => Promise<void>
  fieldErrors: Record<string, string>
}

const registerFields = ['displayName', 'username', 'email', 'password', 'phoneNumber'] as const

export function RegisterForm({ onSubmit, fieldErrors }: RegisterFormProps) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterPayload>()

  useEffect(() => {
    registerFields.forEach((field) => {
      const message = fieldErrors[field]
      if (message) setError(field, { type: 'server', message })
    })
  }, [fieldErrors, setError])

  return (
    <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
      <div className="field">
        <label htmlFor="register-name">Display name</label>
        <input id="register-name" autoComplete="name" {...register('displayName', { required: 'Display name is required' })} />
        {errors.displayName && <span className="field-error">{errors.displayName.message}</span>}
      </div>

      <div className="field">
        <label htmlFor="register-username">Username</label>
        <input id="register-username" autoComplete="username" {...register('username', { required: 'Username is required' })} />
        {errors.username && <span className="field-error">{errors.username.message}</span>}
      </div>

      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input id="register-email" type="email" autoComplete="email" {...register('email', { required: 'Email is required' })} />
        {errors.email && <span className="field-error">{errors.email.message}</span>}
      </div>

      <div className="field">
        <label htmlFor="register-phone">Phone number (optional)</label>
        <input
          id="register-phone"
          type="tel"
          autoComplete="tel"
          {...register('phoneNumber', {
            setValueAs: (value: string) => value.trim() || undefined,
          })}
        />
        {errors.phoneNumber && <span className="field-error">{errors.phoneNumber.message}</span>}
      </div>

      <PasswordField
        id="register-password"
        autoComplete="new-password"
        registration={register('password', {
          required: 'Password is required',
          minLength: { value: 8, message: 'Use at least 8 characters' },
        })}
        error={errors.password?.message}
      />

      <button className="mt-1 inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-extrabold text-white disabled:opacity-50" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Please wait…' : 'Create account'}
      </button>
    </form>
  )
}
