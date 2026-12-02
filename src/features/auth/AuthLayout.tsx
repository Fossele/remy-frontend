import { ShieldCheckIcon, UsersThreeIcon } from '@phosphor-icons/react'

type AuthLayoutProps = {
  mode: 'signin' | 'register'
  statusMessage?: string
  errorMessage?: string
  onModeChange: () => void
  children: React.ReactNode
}

export function AuthLayout({ mode, statusMessage, errorMessage, onModeChange, children }: AuthLayoutProps) {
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

        {statusMessage && (
          <p className="mb-4 rounded-lg bg-[#e8f3eb] p-3 text-sm text-[#245b3a]" role="status">
            {statusMessage}
          </p>
        )}
        {errorMessage && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{errorMessage}</p>}

        {children}

        <p className="mt-5 flex justify-center gap-1.5 text-[13px] text-[#806f61]">
          {mode === 'signin' ? 'New to Remy?' : 'Already have an account?'}
          <button className="min-h-11 px-0 text-sm font-extrabold text-[#D4621A] disabled:opacity-50" type="button" onClick={onModeChange}>
            {mode === 'signin' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  )
}
