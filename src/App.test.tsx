import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { api } from './api'
import App from './App'

const stompState = vi.hoisted(() => ({ publish: vi.fn() }))

vi.mock('@stomp/stompjs', () => ({
  Client: class {
    connected = false
    private readonly options: { onConnect: () => void }

    constructor(options: { onConnect: () => void }) {
      this.options = options
    }

    activate() {
      this.connected = true
      this.options.onConnect()
    }

    deactivate() {
      this.connected = false
      return Promise.resolve()
    }

    publish(message: { destination: string; body: string }) {
      stompState.publish(message)
    }

    subscribe() {
      return { unsubscribe: vi.fn() }
    }
  },
}))

describe('Remy app', () => {
  it('redirects an unauthenticated visit to a protected page to login', () => {
    render(<MemoryRouter initialEntries={['/neighborhood']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
  })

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
    expect(screen.queryByText('Bepanda community')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()

    view.unmount()
  })

  it('makes the signup route public', () => {
    render(<MemoryRouter initialEntries={['/signup']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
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
    expect(sessionStorage.getItem('accessToken')).toBe('access-token')
  })

  it('submits a neighborhood join request and shows pending verification', async () => {
    const user = userEvent.setup()
    const neighborhood = {
      id: 'bepanda-id',
      name: 'Bepanda',
      location: 'Douala III, Bepanda',
      description: 'Community for Bepanda residents',
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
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
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({
        data: [{
          id: 'road-repair',
          name: 'Road repair',
          description: 'Gravel and drainage work.',
          targetAmount: 500000,
          contributedAmount: 214500,
          availableAmount: 214500,
          reservedAmount: 0,
        }],
      } as never)
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    await user.click(screen.getAllByRole('link', { name: 'Funds' })[0])

    expect(await screen.findByText('Road repair')).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/funds')
  })

  it('creates a channel through the neighborhood API', async () => {
    const user = userEvent.setup()
    const channel = {
      id: 'safety-id',
      name: 'Safety alerts',
      category: 'SAFETY',
      description: 'Urgent neighborhood alerts',
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [channel] } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: channel } as never)
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    await user.click(screen.getByRole('button', { name: 'Create channel' }))
    await user.type(screen.getByLabelText('Channel name'), channel.name)
    await user.type(screen.getByLabelText('Description'), channel.description)
    await user.selectOptions(screen.getByLabelText('Category'), channel.category)
    await user.click(screen.getByRole('dialog').querySelector('button[type="submit"]')!)

    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/channels', {
      name: channel.name,
      description: channel.description,
      category: channel.category,
    })
    expect(await screen.findAllByText(channel.name)).toHaveLength(2)
  })

  it('verifies a pending member through the neighborhood API', async () => {
    const user = userEvent.setup()
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: null } as never)
    render(<MemoryRouter initialEntries={['/neighborhood']}><App /></MemoryRouter>)

    await user.type(screen.getByRole('textbox', { name: 'Pending member ID' }), 'member-uuid')
    await user.click(screen.getByRole('button', { name: 'Verify member' }))

    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/members/member-uuid/verify')
    expect(await screen.findByRole('status')).toHaveTextContent('Member verified.')
  })

  it('creates a fund and refreshes the neighborhood funds', async () => {
    const user = userEvent.setup()
    const createdFund = {
      id: 'community-garden',
      name: 'Community garden',
      description: 'Shared vegetable garden.',
      targetAmount: 100000,
      contributedAmount: 0,
      availableAmount: 0,
      reservedAmount: 0,
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [createdFund] } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: createdFund } as never)
    render(<MemoryRouter initialEntries={['/funds']}><App /></MemoryRouter>)

    await screen.findByText('No community funds yet')
    await user.click(screen.getByRole('button', { name: 'Create fund' }))
    await user.type(screen.getByLabelText('Fund name'), 'Community garden')
    await user.type(screen.getByLabelText('Description'), 'Shared vegetable garden.')
    await user.type(screen.getByLabelText('Target amount (XAF, optional)'), '100000')
    await user.click(screen.getByRole('dialog').querySelector('button[type="submit"]')!)

    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/funds', {
      name: 'Community garden',
      description: 'Shared vegetable garden.',
      targetAmount: 100000,
    })
    expect(await screen.findByRole('heading', { name: 'Community garden' })).toBeInTheDocument()
  })

  it('submits a withdrawal request and refreshes its status', async () => {
    const user = userEvent.setup()
    const fund = {
      id: 'road-repair',
      name: 'Road repair',
      description: 'Gravel and drainage work.',
      contributedAmount: 214500,
      availableAmount: 214500,
      reservedAmount: 0,
    }
    const withdrawal = {
      id: 'withdrawal-id',
      amount: 25000,
      purpose: 'Gravel delivery',
      beneficiaryName: 'Roadworks contractor',
      beneficiaryPhone: '670000000',
      status: 'PENDING',
      requiredApprovals: 2,
      approvalsReceived: 0,
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [fund] } as never)
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [withdrawal] } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: withdrawal } as never)
    render(<MemoryRouter initialEntries={['/funds']}><App /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Withdraw' }))
    await user.click(screen.getByRole('button', { name: 'Request withdrawal' }))
    await user.type(screen.getByLabelText('Amount (XAF)'), '25000')
    await user.type(screen.getByLabelText('Purpose'), 'Gravel delivery')
    await user.type(screen.getByLabelText('Beneficiary name'), 'Roadworks contractor')
    await user.type(screen.getByLabelText('Cameroon mobile number'), '670000000')
    await user.click(screen.getByRole('dialog').querySelector('button[type="submit"]')!)

    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/funds/road-repair/withdrawals', {
      amount: 25000,
      purpose: 'Gravel delivery',
      beneficiaryName: 'Roadworks contractor',
      beneficiaryPhone: '670000000',
      beneficiaryMedium: undefined,
    })
    expect(await screen.findByText(/25,000 XAF/)).toBeInTheDocument()
  })

  it('sends a chat message', async () => {
    const user = userEvent.setup()
    stompState.publish.mockClear()
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({
        data: [{ id: 'general-id', name: 'general', category: 'GENERAL', description: 'Everyday neighborhood chat' }],
      } as never)
      .mockResolvedValueOnce({ data: [] } as never)
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    render(<MemoryRouter initialEntries={['/chats']}><App /></MemoryRouter>)

    const composer = await screen.findByRole('textbox', { name: 'Message general' })
    await screen.findByText('Connected')
    await user.type(composer, 'The meeting starts at 6 PM')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(stompState.publish).toHaveBeenCalledWith({
      destination: '/app/chat.sendMessage/general-id',
      body: JSON.stringify({
        channelId: 'general-id',
        mutationType: 'CREATE',
        content: 'The meeting starts at 6 PM',
      }),
    })
    expect(composer).toHaveValue('')
  })
})
