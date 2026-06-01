import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import { TicketDetailContainer } from './TicketDetailContainer'

vi.mock('axios')

const mockedGet = vi.mocked(axios.get)
const mockedPost = vi.mocked(axios.post)

const mockTicket = {
  id: 'ticket-1',
  subject: 'Help needed',
  body: 'I need help with my order',
  status: 'open',
  category: 'general_question',
  fromEmail: 'john@example.com',
  fromName: 'John Doe',
  assigneeId: null,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

function renderContainer() {
  render(<TicketDetailContainer ticketId="ticket-1" />, { wrapper })
}

async function waitForForm() {
  return screen.findByPlaceholderText('Write a reply…')
}

describe('TicketDetailContainer — Polish reply', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedGet.mockImplementation((url: string) => {
      if (url.includes('/messages')) return Promise.resolve({ data: [] })
      if (url.includes('/agents')) return Promise.resolve({ data: [] })
      return Promise.resolve({ data: mockTicket })
    })
  })

  describe('Polish button', () => {
    it('is rendered', async () => {
      renderContainer()
      await waitForForm()
      expect(screen.getByRole('button', { name: 'Polish' })).toBeInTheDocument()
    })

    it('is disabled when the textarea is empty', async () => {
      renderContainer()
      await waitForForm()
      expect(screen.getByRole('button', { name: 'Polish' })).toBeDisabled()
    })

    it('is enabled once the textarea has text', async () => {
      const user = userEvent.setup()
      renderContainer()
      await user.type(await waitForForm(), 'Some draft reply')
      expect(screen.getByRole('button', { name: 'Polish' })).toBeEnabled()
    })
  })

  describe('polish flow', () => {
    it('calls the polish-reply endpoint with the current body', async () => {
      const user = userEvent.setup()
      mockedPost.mockResolvedValue({ data: { body: 'Polished reply' } })
      renderContainer()
      await user.type(await waitForForm(), 'rough draft')
      await user.click(screen.getByRole('button', { name: 'Polish' }))
      await waitFor(() => expect(mockedPost).toHaveBeenCalledOnce())
      expect(mockedPost).toHaveBeenCalledWith(
        expect.stringContaining('/api/tickets/ticket-1/polish-reply'),
        { body: 'rough draft' },
        expect.objectContaining({ withCredentials: true }),
      )
    })

    it('replaces the textarea content with the polished reply', async () => {
      const user = userEvent.setup()
      mockedPost.mockResolvedValue({ data: { body: 'Polished reply' } })
      renderContainer()
      await user.type(await waitForForm(), 'rough draft')
      await user.click(screen.getByRole('button', { name: 'Polish' }))
      expect(await screen.findByDisplayValue('Polished reply')).toBeInTheDocument()
    })

    it('shows "Polishing…" and disables both buttons while in flight', async () => {
      const user = userEvent.setup()
      mockedPost.mockReturnValue(new Promise(() => {}))
      renderContainer()
      await user.type(await waitForForm(), 'rough draft')
      await user.click(screen.getByRole('button', { name: 'Polish' }))
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Polishing…' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Send Reply' })).toBeDisabled()
      })
    })

    it('shows the server error message when the request fails', async () => {
      const user = userEvent.setup()
      mockedPost.mockRejectedValue({
        response: { data: { error: 'Failed to polish reply. Check that OPENAI_API_KEY is set and the model is available.' } },
      })
      renderContainer()
      await user.type(await waitForForm(), 'rough draft')
      await user.click(screen.getByRole('button', { name: 'Polish' }))
      expect(await screen.findByText(/Failed to polish reply/)).toBeInTheDocument()
    })

    it('shows a fallback error when the server returns no message', async () => {
      const user = userEvent.setup()
      mockedPost.mockRejectedValue({ response: { data: {} } })
      renderContainer()
      await user.type(await waitForForm(), 'rough draft')
      await user.click(screen.getByRole('button', { name: 'Polish' }))
      expect(await screen.findByText('Failed to polish reply.')).toBeInTheDocument()
    })
  })
})
