import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import UsersPage from './UsersPage'

vi.mock('axios')

const mockedGet = vi.mocked(axios.get)

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

const USERS = [
  {
    id: '1',
    name: 'Alice Admin',
    email: 'alice@example.com',
    role: 'admin' as const,
    emailVerified: true,
    createdAt: '2024-01-15T00:00:00.000Z',
  },
  {
    id: '2',
    name: null,
    email: 'bob@example.com',
    role: 'agent' as const,
    emailVerified: false,
    createdAt: '2024-03-20T00:00:00.000Z',
  },
]

describe('UsersPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows skeleton table while loading', () => {
    mockedGet.mockReturnValue(new Promise(() => {}))
    render(<UsersPage />, { wrapper })

    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.queryByText('alice@example.com')).not.toBeInTheDocument()
  })

  it('renders all users after a successful fetch', async () => {
    mockedGet.mockResolvedValue({ data: USERS })
    render(<UsersPage />, { wrapper })

    await waitFor(() => expect(screen.getByText('Alice Admin')).toBeInTheDocument())
    expect(screen.getByText('alice@example.com')).toBeInTheDocument()
    expect(screen.getByText('bob@example.com')).toBeInTheDocument()
  })

  it('renders — for users with no name', async () => {
    mockedGet.mockResolvedValue({ data: USERS })
    render(<UsersPage />, { wrapper })

    await waitFor(() => expect(screen.getByText('—')).toBeInTheDocument())
  })

  it('renders role badges for each user', async () => {
    mockedGet.mockResolvedValue({ data: USERS })
    render(<UsersPage />, { wrapper })

    await waitFor(() => expect(screen.getByText('admin')).toBeInTheDocument())
    expect(screen.getByText('agent')).toBeInTheDocument()
  })

  it('shows an error message when the fetch fails', async () => {
    mockedGet.mockRejectedValue(new Error('Network error'))
    render(<UsersPage />, { wrapper })

    await waitFor(() =>
      expect(screen.getByText('Failed to load users')).toBeInTheDocument()
    )
  })

  it('calls the correct endpoint', async () => {
    mockedGet.mockResolvedValue({ data: [] })
    render(<UsersPage />, { wrapper })

    await waitFor(() => expect(mockedGet).toHaveBeenCalledOnce())
    expect(mockedGet).toHaveBeenCalledWith(
      expect.stringContaining('/api/admin/users'),
      expect.objectContaining({ withCredentials: true })
    )
  })
})

describe('Create User dialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedGet.mockResolvedValue({ data: [] })
  })

  it('is not visible on initial render', () => {
    render(<UsersPage />, { wrapper })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens when the Create User button is clicked', async () => {
    const user = userEvent.setup()
    render(<UsersPage />, { wrapper })

    await user.click(screen.getByRole('button', { name: 'Create User' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Create User', { selector: '[data-slot="dialog-title"]' })).toBeInTheDocument()
  })

  it('closes when Escape is pressed', async () => {
    const user = userEvent.setup()
    render(<UsersPage />, { wrapper })

    await user.click(screen.getByRole('button', { name: 'Create User' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes when clicking the backdrop', async () => {
    const user = userEvent.setup()
    render(<UsersPage />, { wrapper })

    await user.click(screen.getByRole('button', { name: 'Create User' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.click(document.querySelector('[data-slot="dialog-overlay"]')!)

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
