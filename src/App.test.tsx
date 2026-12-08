import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { ApiError, api } from './api'
import { registerUser } from './features/auth/authService'
import App from './App'

const stompState = vi.hoisted(() => ({
  publish: vi.fn(),
  subscriptions: [] as Array<{ destination: string; callback: (frame: { body: string }) => void }>,
}))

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

    subscribe(destination: string, callback: (frame: { body: string }) => void) {
      stompState.subscriptions.push({ destination, callback })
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
    expect(screen.getByLabelText('Phone number (optional)')).toHaveAttribute('id', 'register-phone')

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

  it('sends a trimmed optional phone number when provided', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({ data: null } as never)

    await registerUser({
      displayName: 'Alice Doe',
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
      phoneNumber: ' +237 670 000 000 ',
    })

    expect(post).toHaveBeenCalledWith('/api/auth/register', {
      displayName: 'Alice Doe',
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
      phoneNumber: '+237 670 000 000',
    })
  })

  it('shows registration validation errors from Problem Details', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'post').mockRejectedValueOnce(new ApiError(400, {
      title: 'Bad Request',
      detail: 'Request validation failed.',
      errors: { email: 'Email is already registered.' },
    }))
    render(<MemoryRouter initialEntries={['/signup']}><App /></MemoryRouter>)

    await user.type(screen.getByLabelText('Display name'), 'Alice Doe')
    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Email is already registered.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Request validation failed.')
  })

  it('signs in through the API and opens neighborhood discovery', async () => {
    const user = userEvent.setup()
    vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { accessToken: 'access-token', refreshToken: 'refresh-token' },
    } as never)
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [] } as never)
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
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [neighborhood] } as never)
      .mockResolvedValueOnce({ data: [] } as never)
      .mockResolvedValueOnce({ data: [neighborhood] } as never)
      .mockResolvedValueOnce({ data: [] } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: null } as never)
    render(<MemoryRouter initialEntries={['/neighborhoods']}><App /></MemoryRouter>)

    await user.click(await screen.findByRole('link', { name: /Bepanda/ }))
    await user.click(await screen.findByRole('button', { name: 'Request to join' }))

    expect(await screen.findByRole('heading', { name: 'Waiting for verification' })).toBeInTheDocument()
    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/join')
  })

  it.each([
    { status: 'VERIFIED', role: 'ADMIN', message: 'You’re already a verified member of this neighborhood.' },
    { status: 'PENDING', role: 'MEMBER', message: 'Your request to join is pending verification.' },
  ])('does not offer another join request for $status memberships', async ({ status, role, message }) => {
    const neighborhood = {
      id: 'bepanda-id',
      name: 'Bepanda',
      location: 'Douala III, Bepanda',
      description: 'Community for Bepanda residents',
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [neighborhood] } as never)
      .mockResolvedValueOnce({
        data: [{ neighborhood, membership: { status, role } }],
      } as never)
    const post = vi.spyOn(api, 'post')
    render(<MemoryRouter initialEntries={['/neighborhoods/bepanda-id']}><App /></MemoryRouter>)

    expect(await screen.findByText(message)).toHaveAttribute('role', 'status')
    expect(screen.queryByRole('button', { name: 'Request to join' })).not.toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
    expect(api.get).toHaveBeenCalledWith('/api/neighborhoods/mine')
  })

  it('activates a verified neighborhood before opening its chat', async () => {
    const user = userEvent.setup()
    const neighborhood = {
      id: 'bepanda-id',
      name: 'Bepanda',
      location: 'Douala III, Bepanda',
      description: 'Community for Bepanda residents',
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    vi.spyOn(api, 'get')
      .mockResolvedValueOnce({ data: [neighborhood] } as never)
      .mockResolvedValueOnce({
        data: [{ neighborhood, membership: { status: 'VERIFIED', role: 'MEMBER' } }],
      } as never)
      .mockResolvedValueOnce({ data: [] } as never)
    render(<MemoryRouter initialEntries={['/neighborhoods/bepanda-id']}><App /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Open neighborhood chat' }))

    expect(JSON.parse(localStorage.getItem('selectedNeighborhood') ?? 'null')).toEqual(neighborhood)
    expect(await screen.findByRole('heading', { name: 'Chats' })).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/channels')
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
    const neighborhood = {
      id: 'bepanda-id',
      name: 'Bepanda',
      location: 'Douala III, Bepanda',
      description: 'Community',
    }
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify(neighborhood))
    const get = vi.spyOn(api, 'get')
      .mockResolvedValueOnce({
        data: [{
          neighborhood,
          membership: { status: 'VERIFIED', role: 'ADMIN' },
        }],
      } as never)
      .mockResolvedValueOnce({
        data: [{
          id: 'membership-id',
          neighborhoodId: 'bepanda-id',
          userId: 'member-uuid',
          username: 'resident-alice',
          status: 'PENDING',
          role: 'MEMBER',
          verifiedAt: null,
        }],
      } as never)
    const post = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { id: 'membership-id', status: 'VERIFIED' },
    } as never)
    render(<MemoryRouter initialEntries={['/neighborhood']}><App /></MemoryRouter>)

    const verifyButton = await screen.findByRole('button', { name: 'Verify member' })
    expect(screen.getByText('Username: resident-alice')).toBeInTheDocument()
    expect(screen.queryByText(/member-uuid/)).not.toBeInTheDocument()
    await user.click(verifyButton)

    expect(get).toHaveBeenNthCalledWith(1, '/api/neighborhoods/mine')
    expect(get).toHaveBeenNthCalledWith(2, '/api/neighborhoods/bepanda-id/members/pending')
    expect(api.get).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/members/pending')
    expect(post).toHaveBeenCalledWith('/api/neighborhoods/bepanda-id/members/member-uuid/verify')
    expect(await screen.findByRole('status')).toHaveTextContent('Member verified.')
  })

  it('does not load or show pending members to an ordinary neighborhood member', async () => {
    sessionStorage.setItem('accessToken', 'test-access-token')
    localStorage.setItem('selectedNeighborhood', JSON.stringify({
      id: 'bepanda-id', name: 'Bepanda', location: 'Douala III, Bepanda', description: 'Community',
    }))
    const get = vi.spyOn(api, 'get').mockResolvedValueOnce({
      data: [{
        neighborhood: {
          id: 'bepanda-id',
          name: 'Bepanda',
          location: 'Douala III, Bepanda',
          description: 'Community',
        },
        membership: { status: 'VERIFIED', role: 'MEMBER' },
      }],
    } as never)
    render(<MemoryRouter initialEntries={['/neighborhood']}><App /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.queryByText('Checking neighborhood permissions…')).not.toBeInTheDocument()
    })

    expect(get).toHaveBeenCalledOnce()
    expect(get).toHaveBeenCalledWith('/api/neighborhoods/mine')
    expect(screen.queryByRole('heading', { name: 'Pending membership requests' })).not.toBeInTheDocument()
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
    stompState.subscriptions.length = 0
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

    const errorSubscription = stompState.subscriptions.find(({ destination }) => destination === '/user/queue/errors')
    expect(errorSubscription).toBeDefined()
    errorSubscription?.callback({
      body: JSON.stringify({ title: 'Bad Request', detail: 'Message content is invalid.' }),
    })
    expect(await screen.findByRole('alert')).toHaveTextContent('Bad Request: Message content is invalid.')
  })
})
