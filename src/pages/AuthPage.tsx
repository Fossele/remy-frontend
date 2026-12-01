
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { EyeIcon, EyeSlashIcon, ShieldCheckIcon, UsersThreeIcon } from '@phosphor-icons/react'
import axios from 'axios'
import { api } from '../api'

type AuthValues = {
  name?: string
  email?: string
  username: string
  password: string
}

export function AuthPage({ initialMode = 'signin' }: { initialMode?: 'signin' | 'register' }) {
  const [mode, setMode] = useState(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [apiError, setApiError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthValues>()

  const submit = handleSubmit(async (values) => {
    setApiError('')
    try {
      if (mode === 'register') {
        await api.post('/api/auth/register', {
          username: values.username,
          email: values.email,
          password: values.password,
          displayName: values.name,
        })
        navigate('/login', { state: { registered: true }, replace: true })
        return
      }

      const { data } = await api.post<{ accessToken: string; refreshToken: string }>('/api/auth/login', {
        username: values.username,
        password: values.password,
      })
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      navigate(location.state?.from?.pathname || '/neighborhoods', { replace: true })
    } catch (error) {
      setApiError(
        axios.isAxiosError(error) && typeof error.response?.data === 'string'
          ? error.response.data
          : mode === 'signin'
            ? 'We couldn’t sign you in. Check your details and try again.'
            : 'We couldn’t create your account. Check your details and try again.',
      )
    }
  })

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-6">
      <section className="w-full max-w-[430px] rounded-[20px] border border-[#eadbc4] bg-[#fffaf2] p-8 shadow-[0_20px_50px_rgba(75,48,22,0.10)]">
        <div className="flex items-center gap-2.5 text-xl font-extrabold">
          <div className="grid size-[38px] place-items-center rounded-full bg-[#F4AE52] text-[#2A1A0E]"><UsersThreeIcon size={24} weight="duotone" /></div>
          Remy
        </div>

        <div className="mb-6 mt-8">
          <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-[#f7e6c9] px-2.5 py-1 text-xs font-extrabold"><ShieldCheckIcon size={15} weight="fill" /> Bepanda community</span>
          <h1 className="mb-2 mt-2.5 text-[30px] font-bold leading-tight tracking-tight text-[#2A1A0E]">{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="text-[#806f61] leading-relaxed">{mode === 'signin' ? 'Sign in to keep up with your neighborhood.' : 'Join your neighbors and start taking part.'}</p>
        </div>

        {location.state?.registered && (
          <p className="mb-4 rounded-lg bg-[#e8f3eb] p-3 text-sm text-[#245b3a]" role="status">
            Account created. Sign in to find your neighborhood.
          </p>
        )}
        {apiError && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{apiError}</p>}

        <form className="flex flex-col" onSubmit={submit}>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="name">Display name</label>
              <input id="name" autoComplete="name" {...register('name', { required: 'Display name is required' })} />
              {errors.name && <span className="field-error">{errors.name.message}</span>}
            </div>
          )}

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" autoComplete="username" {...register('username', { required: 'Username is required' })} />
              {errors.username && <span className="field-error">{errors.username.message}</span>}
            </div>
          )}

          {mode === 'register' ? (
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" {...register('email', { required: 'Email is required' })} />
              {errors.email && <span className="field-error">{errors.email.message}</span>}
            </div>
          ) : (
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" autoComplete="username" {...register('username', { required: 'Username is required' })} />
              {errors.username && <span className="field-error">{errors.username.message}</span>}
            </div>
          )}

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="password-input">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Use at least 8 characters' },
                })}
              />
              <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeSlashIcon size={20} /> : <EyeIcon size={20} />}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password.message}</span>}
          </div>

          <button className="mt-1 inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-extrabold text-white disabled:opacity-50" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 flex justify-center gap-1.5 text-[13px] text-[#806f61]">
          {mode === 'signin' ? 'New to Remy?' : 'Already have an account?'}
          <button className="min-h-11 px-0 text-sm font-extrabold text-[#D4621A] disabled:opacity-50" type="button" onClick={() => setMode(mode === 'signin' ? 'register' : 'signin')}>
            {mode === 'signin' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  )
}
