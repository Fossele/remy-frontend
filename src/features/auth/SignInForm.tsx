import { useForm } from 'react-hook-form'
import type { SignInPayload } from './authService'
import { PasswordField } from './PasswordField'

type SignInFormProps = {
  onSubmit: (values: SignInPayload) => Promise<void>
}

export function SignInForm({ onSubmit }: SignInFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInPayload>()

  return (
    <form className="flex flex-col" onSubmit={handleSubmit(onSubmit)}>
      <div className="field">
        <label htmlFor="signin-username">Username</label>
        <input id="signin-username" autoComplete="username" {...register('username', { required: 'Username is required' })} />
        {errors.username && <span className="field-error">{errors.username.message}</span>}
      </div>

      <PasswordField
        id="signin-password"
        autoComplete="current-password"
        registration={register('password', {
          required: 'Password is required',
          minLength: { value: 8, message: 'Use at least 8 characters' },
        })}
        error={errors.password?.message}
      />

      <button className="mt-1 inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-extrabold text-white disabled:opacity-50" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Please wait…' : 'Sign in'}
      </button>
    </form>
  )
}
