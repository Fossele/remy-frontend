import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from './AuthLayout'
import { RegisterForm } from './RegisterForm'
import { SignInForm } from './SignInForm'
import { getErrorMessage, getFieldErrors, registerUser, signIn } from './authService'
import type { RegisterPayload, SignInPayload } from './authService'

export function AuthPage({ initialMode = 'signin' }: { initialMode?: 'signin' | 'register' }) {
  const [mode, setMode] = useState(initialMode)
  const navigate = useNavigate()
  const location = useLocation()
  const [apiError, setApiError] = useState(location.state?.logoutError ?? '')
  const [registrationFieldErrors, setRegistrationFieldErrors] = useState<Record<string, string>>({})

  const handleSignIn = async (values: SignInPayload) => {
    setApiError('')
    setRegistrationFieldErrors({})
    try {
      await signIn(values)
      navigate(location.state?.from?.pathname || '/neighborhoods', { replace: true })
    } catch (error) {
      setApiError(getErrorMessage(error, 'We couldn’t sign you in. Check your details and try again.'))
    }
  }

  const handleRegister = async (values: RegisterPayload) => {
    setApiError('')
    setRegistrationFieldErrors({})
    try {
      await registerUser(values)
      setMode('signin')
      navigate('/login', { state: { registered: true }, replace: true })
    } catch (error) {
      setRegistrationFieldErrors(getFieldErrors(error))
      setApiError(getErrorMessage(error, 'We couldn’t create your account. Check your details and try again.'))
    }
  }

  const toggleMode = () => {
    setApiError('')
    setRegistrationFieldErrors({})
    setMode((currentMode) => currentMode === 'signin' ? 'register' : 'signin')
  }

  return (
    <AuthLayout
      mode={mode}
      statusMessage={location.state?.registered ? 'Account created. Sign in to find your neighborhood.' : undefined}
      errorMessage={apiError}
      onModeChange={toggleMode}
    >
      {mode === 'signin'
        ? <SignInForm onSubmit={handleSignIn} />
        : <RegisterForm onSubmit={handleRegister} fieldErrors={registrationFieldErrors} />}
    </AuthLayout>
  )
}
