import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import CreateUserDialog from './CreateUserDialog'

vi.mock('axios')

const mockedPost = vi.mocked(axios.post)

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

function renderDialog(onOpenChange = vi.fn()) {
  render(<CreateUserDialog open={true} onOpenChange={onOpenChange} />, { wrapper })
  return { onOpenChange }
}

async function fillForm(
  user: ReturnType<typeof userEvent.setup>,
  values: { name?: string; email?: string; password?: string } = {},
) {
  const { name = 'Jane Smith', email = 'jane@example.com', password = 'password123' } = values
  await user.type(screen.getByLabelText('Name'), name)
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
}

describe('CreateUserDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('form fields', () => {
    it('renders name, email, and password inputs', () => {
      renderDialog()
      expect(screen.getByLabelText('Name')).toBeInTheDocument()
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
      expect(screen.getByLabelText('Password')).toBeInTheDocument()
    })

    it('renders the submit button', () => {
      renderDialog()
      expect(screen.getByRole('button', { name: 'Create User' })).toBeInTheDocument()
    })
  })

  describe('validation', () => {
    it('shows an error when name is shorter than 3 characters', async () => {
      const user = userEvent.setup()
      renderDialog()

      await user.type(screen.getByLabelText('Name'), 'ab')
      await user.tab()

      expect(await screen.findByText('Name must be at least 3 characters')).toBeInTheDocument()
    })

    it('shows an error for an invalid email', async () => {
      const user = userEvent.setup()
      renderDialog()

      await user.type(screen.getByLabelText('Email'), 'notanemail')
      await user.tab()

      expect(await screen.findByText('Invalid email')).toBeInTheDocument()
    })

    it('shows an error when password is shorter than 8 characters', async () => {
      const user = userEvent.setup()
      renderDialog()

      await user.type(screen.getByLabelText('Password'), '1234567')
      await user.tab()

      expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument()
    })

    it('shows all field errors when submitting an empty form', async () => {
      const user = userEvent.setup()
      renderDialog()

      await user.click(screen.getByRole('button', { name: 'Create User' }))

      expect(await screen.findByText('Name must be at least 3 characters')).toBeInTheDocument()
      expect(screen.getByText('Invalid email')).toBeInTheDocument()
      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
    })
  })

  describe('submission', () => {
    it('posts to the correct endpoint with the form values', async () => {
      const user = userEvent.setup()
      mockedPost.mockResolvedValue({ data: {} })
      renderDialog()

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Create User' }))

      await waitFor(() => expect(mockedPost).toHaveBeenCalledOnce())
      expect(mockedPost).toHaveBeenCalledWith(
        expect.stringContaining('/api/admin/users'),
        { name: 'Jane Smith', email: 'jane@example.com', password: 'password123' },
        expect.objectContaining({ withCredentials: true }),
      )
    })

    it('calls onOpenChange(false) after a successful submission', async () => {
      const user = userEvent.setup()
      mockedPost.mockResolvedValue({ data: {} })
      const { onOpenChange } = renderDialog()

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Create User' }))

      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    })

    it('shows the server error message when the request fails', async () => {
      const user = userEvent.setup()
      mockedPost.mockRejectedValue({ response: { data: { error: 'Email already in use' } } })
      vi.mocked(axios.isAxiosError).mockReturnValue(true)
      renderDialog()

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Create User' }))

      expect(await screen.findByText('Email already in use')).toBeInTheDocument()
    })

    it('shows a fallback error message when the server returns no message', async () => {
      const user = userEvent.setup()
      mockedPost.mockRejectedValue({ response: { data: {} } })
      vi.mocked(axios.isAxiosError).mockReturnValue(true)
      renderDialog()

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Create User' }))

      expect(await screen.findByText('Failed to create user')).toBeInTheDocument()
    })

    it('disables the submit button and shows loading text while the request is in flight', async () => {
      const user = userEvent.setup()
      mockedPost.mockReturnValue(new Promise(() => {}))
      renderDialog()

      await fillForm(user)
      await user.click(screen.getByRole('button', { name: 'Create User' }))

      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Creating…' })).toBeDisabled(),
      )
    })
  })
})
