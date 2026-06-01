import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Send } from 'lucide-react'
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MetaLabel } from '@/components/MetaLabel'
import { TicketDetail } from '@/components/tickets/TicketDetail'
import { UpdateTicket } from '@/components/tickets/UpdateTicket'
import { ThreadEntry } from '@/components/tickets/ThreadEntry'
import { TicketDetailSkeleton } from '@/components/tickets/TicketSkeleton'
import type { Ticket } from '@/lib/types'
import type { Message } from '@helpdesk/core'

const API = import.meta.env.VITE_API_URL

type Agent = { id: string; name: string | null; email: string }


export function TicketDetailContainer({ ticketId }: { ticketId: string }) {
  const queryClient = useQueryClient()
  const [replyBody, setReplyBody] = useState('')

  const { data: ticket, isPending, isError } = useQuery({
    queryKey: ['tickets', ticketId],
    queryFn: () =>
      axios
        .get<Ticket>(`${API}/api/tickets/${ticketId}`, { withCredentials: true })
        .then((r) => r.data),
  })

  const { data: agents = [] } = useQuery({
    queryKey: ['agents'],
    queryFn: () =>
      axios
        .get<Agent[]>(`${API}/api/tickets/agents`, { withCredentials: true })
        .then((r) => r.data),
  })

  const { data: messages = [] } = useQuery({
    queryKey: ['tickets', ticketId, 'messages'],
    queryFn: () =>
      axios
        .get<Message[]>(`${API}/api/tickets/${ticketId}/messages`, { withCredentials: true })
        .then((r) => r.data),
  })

  const assignMutation = useMutation({
    mutationFn: (assigneeId: string | null) =>
      axios.patch(
        `${API}/api/tickets/${ticketId}/assignee`,
        { assigneeId },
        { withCredentials: true },
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets', ticketId] }),
  })

  const replyMutation = useMutation({
    mutationFn: (body: string) =>
      axios.post<Message>(
        `${API}/api/tickets/${ticketId}/messages`,
        { body },
        { withCredentials: true },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets', ticketId, 'messages'] })
      setReplyBody('')
    },
  })

  function handleReply(e: React.FormEvent) {
    e.preventDefault()
    if (!replyBody.trim()) return
    replyMutation.mutate(replyBody)
  }

  if (isError) return <p className="text-sm text-destructive">Failed to load ticket.</p>
  if (isPending) return <TicketDetailSkeleton />

  return (
    <div className="grid grid-cols-[1fr_260px] gap-6 items-start">
      {/* ── Left column ── */}
      <div className="space-y-5">
        <TicketDetail ticket={ticket} />

        <Card>
          <CardContent className="pt-5 space-y-5">
            <MetaLabel>Replies</MetaLabel>

            {messages.length === 0 ? (
              <p className="text-sm text-muted-foreground">No replies yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {messages.map((msg) => (
                  <div key={msg.id} className="py-4 first:pt-0 last:pb-0">
                    <ThreadEntry message={msg} />
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleReply} className="space-y-3 pt-2 border-t">
              <Textarea
                placeholder="Write a reply…"
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                rows={3}
                className="resize-none"
                disabled={replyMutation.isPending}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={!replyBody.trim() || replyMutation.isPending}
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  Send Reply
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* ── Right column ── */}
      <UpdateTicket
        ticket={ticket}
        agents={agents}
        onAssign={(assigneeId) => assignMutation.mutate(assigneeId)}
        isAssigning={assignMutation.isPending}
      />
    </div>
  )
}
