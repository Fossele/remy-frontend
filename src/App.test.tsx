import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

describe('Remy app', () => {
  it('renders sign-in and registration routes', async () => {
    const user = userEvent.setup()
    const view = render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()

    view.unmount()
  })
  it('opens the Funds destination', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    await user.click(screen.getAllByRole('link', { name: 'Funds' })[0])

    expect(screen.getByText('Road repair')).toBeInTheDocument()
    expect(screen.getByText('Community lighting')).toBeInTheDocument()
  })

  it('sends a chat message', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    const composer = screen.getByRole('textbox', { name: 'Message general' })
    await user.type(composer, 'The meeting starts at 6 PM')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(screen.getByText('The meeting starts at 6 PM')).toBeInTheDocument()
  })
})
