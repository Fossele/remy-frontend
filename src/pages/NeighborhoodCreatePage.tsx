import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ArrowLeftIcon, MapPinIcon } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { getErrorMessage, getFieldErrors } from '../features/auth/authService'
import type { Neighborhood } from '../types'

type NeighborhoodForm = Pick<Neighborhood, 'name' | 'location' | 'description'>

export function NeighborhoodCreatePage() {
  const navigate = useNavigate()
  const [apiError, setApiError] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<NeighborhoodForm>()

  const submit = handleSubmit(async (values) => {
    setApiError('')
    try {
      const { data } = await api.post<Neighborhood>('/api/neighborhoods', values)
      localStorage.setItem('selectedNeighborhood', JSON.stringify(data))
      navigate('/neighborhood', { replace: true, state: { createdNeighborhood: data } })
    } catch (error) {
      console.error(error)
      setApiError(getErrorMessage(error, 'We couldn’t create this neighborhood. Check the details and try again.'))
      const fieldErrors = getFieldErrors(error)
      for (const field of ['name', 'location', 'description'] as const) {
        const message = fieldErrors[field]
        if (message) setError(field, { type: 'server', message })
      }
    }
  })

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <section className="w-full max-w-xl rounded-2xl border border-[#eadbc4] bg-[#fffaf2] p-6 shadow-[0_10px_30px_rgba(75,48,22,0.08)] sm:p-8">
        <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#675849]" to="/neighborhoods"><ArrowLeftIcon size={18} /> Back to neighborhoods</Link>
        <div className="mb-6 mt-6">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[#D4621A]"><MapPinIcon size={17} /> Start a local community</span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#2A1A0E]">Create a neighborhood</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#806f61]">Share the neighborhood area, not your private home address. You’ll become its verified administrator.</p>
        </div>

        {apiError && <p className="mb-4 rounded-lg bg-[#fbe8e2] p-3 text-sm text-[#8f321d]" role="alert">{apiError}</p>}
        <form className="flex flex-col" onSubmit={submit}>
          <div className="field">
            <label htmlFor="neighborhood-name">Neighborhood name</label>
            <input id="neighborhood-name" {...register('name', { required: 'Enter a neighborhood name' })} />
            {errors.name && <span className="field-error">{errors.name.message}</span>}
          </div>
          <div className="field">
            <label htmlFor="neighborhood-location">Shared area or landmark</label>
            <input id="neighborhood-location" placeholder="e.g. Douala III, Bepanda, near Bepanda Omnisports" {...register('location', { required: 'Enter a broad area or landmark' })} />
            {errors.location && <span className="field-error">{errors.location.message}</span>}
            <span className="text-xs leading-relaxed text-[#806f61]">Do not enter a resident’s exact home address.</span>
          </div>
          <div className="field">
            <label htmlFor="neighborhood-description">Description</label>
            <textarea id="neighborhood-description" {...register('description', { required: 'Add a short description' })} />
            {errors.description && <span className="field-error">{errors.description.message}</span>}
          </div>
          <button className="button primary mt-2 w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating neighborhood…' : 'Create neighborhood'}
          </button>
        </form>
      </section>
    </main>
  )
}
