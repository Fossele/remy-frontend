import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { api } from './api'
import App from './App'

describe('Remy app', () => {
  it('shows a not-found page for unknown routes', () => {
    render(<MemoryRouter initialEntries={['/missing-page']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Looks like this path wandered off.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to chats' })).toHaveAttribute('href', '/chats')
  })

  it('shows a connection recovery page', () => {
    render(<MemoryRouter initialEntries={['/not-connected']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'We can’t reach Remy right now.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('renders sign-in and registration routes', async () => {
    const user = userEvent.setup()
    const view = render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()

    view.unmount()
  })

  it('clears errors and form state when switching auth modes', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'post').mockRejectedValueOnce(new Error('Request failed'))
    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)

    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t sign you in.')

    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Display name')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByLabelText('Username')).toHaveValue('')
    expect(screen.getByLabelText('Password')).toHaveValue('')
  })

  it('registers with distinct input IDs and returns to sign-in', async () => {
    const user = userEvent.setup()
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: null } as never)
    render(<MemoryRouter initialEntries={['/signup']}><App /></MemoryRouter>)

    expect(screen.getByLabelText('Display name')).toHaveAttribute('id', 'register-name')
    expect(screen.getByLabelText('Username')).toHaveAttribute('id', 'register-username')
    expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'register-email')
    expect(screen.getByLabelText('Password')).toHaveAttribute('id', 'register-password')

    await user.type(screen.getByLabelText('Display name'), 'Alice Doe')
    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Account created. Sign in to find your neighborhood.')
    expect(post).toHaveBeenCalledWith('/api/auth/register', {
      displayName: 'Alice Doe',
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
    })
  })

  it('signs in through the API and opens neighborhood discovery', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { accessToken: 'access-token', refreshToken: 'refresh-token' },
    } as never)
    vi.spyOn(api, 'get').mockResolvedValueOnce({ data: [] } as never)
    render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)

    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await screen.findByRole('heading', { name: 'No neighborhoods yet' })
    expect(api.post).toHaveBeenCalledWith('/api/auth/login', { username: 'alice', password: 'password123' })
    expect(localStorage.getItem('accessToken')).toBe('access-token')
  })

  it('submits a neighborhood join request and shows pending verification', async () => {
    const user = userEvent.setup()
    const neighborhood = {
      id: 'bepanda-id',
      name: 'Bepanda',
      location: 'Douala III, Bepanda',
      description: 'Community for Bepanda residents',
    }
    localStorage.setItem('accessToken', 'test-access-token')
    vi.spyOn(api, 'get').mockResolvedValue({ data: [neighborhood] } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: null } as never)
    render(<MemoryRouter initialEntries={['/neighborhoods']}><App /></MemoryRouter>)

    await user.click(await screen.findByRole('link', { name: /Bepanda/ }))
    await user.click(await screen.findByRole('button', { name: 'Request to join' }))

    expect(await screen.findByRole('heading', { name: 'Waiting for verification' })).toBeInTheDocument()
    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/join')
  })
  it('opens the Funds destination', async () => {
    const user = userEvent.setup()
    localStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    await user.click(screen.getAllByRole('link', { name: 'Funds' })[0])

    expect(screen.getByText('Road repair')).toBeInTheDocument()
    expect(screen.getByText('Community lighting')).toBeInTheDocument()
  })

  it('sends a chat message', async () => {
    const user = userEvent.setup()
    localStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    const composer = screen.getByRole('textbox', { name: 'Message general' })
    await user.type(composer, 'The meeting starts at 6 PM')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(screen.getByText('The meeting starts at 6 PM')).toBeInTheDocument()
  })
})
