import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import { Send, Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MetaLabel } from '@/components/MetaLabel'
import { TicketDetail } from '@/components/tickets/TicketDetail'
import { UpdateTicket } from '@/components/tickets/UpdateTicket'
import { ThreadEntry } from '@/components/tickets/ThreadEntry'
import { TicketDetailSkeleton } from '@/components/tickets/TicketSkeleton'
import type { Ticket } from '@/lib/types'
import { type CreateReplyValues, type Message } from '@helpdesk/core'

const API = import.meta.env.VITE_API_URL ?? ""

type Agent = { id: string; name: string | null; email: string }


export function TicketDetailContainer({ ticketId }: { ticketId: string }) {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { isSubmitting },
  } = useForm<CreateReplyValues>()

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

  const polishMutation = useMutation({
    mutationFn: (body: string) =>
      axios
        .post<{ body: string }>(
          `${API}/api/tickets/${ticketId}/polish-reply`,
          { body },
          { withCredentials: true },
        )
        .then((r) => r.data),
    onSuccess: (data) => {
      setValue('body', data.body, { shouldValidate: true, shouldDirty: true })
    },
  })

  const hasBody = !!watch('body')?.trim()

  const summarizeMutation = useMutation({
    mutationFn: () =>
      axios
        .post<{ summary: string }>(
          `${API}/api/tickets/${ticketId}/summary`,
          {},
          { withCredentials: true },
        )
        .then((r) => r.data),
  })

  const replyMutation = useMutation({
    mutationFn: (values: CreateReplyValues) =>
      axios.post<Message>(
        `${API}/api/tickets/${ticketId}/messages`,
        values,
        { withCredentials: true },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets', ticketId, 'messages'] })
      reset()
    },
  })

  if (isError) return <p className="text-sm text-destructive">Failed to load ticket.</p>
  if (isPending) return <TicketDetailSkeleton />

  return (
    <div className="grid grid-cols-[1fr_260px] gap-6 items-start">
      {/* ── Left column ── */}
      <div className="space-y-5">
        <TicketDetail ticket={ticket} />

        <div className="space-y-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={summarizeMutation.isPending}
            onClick={() => summarizeMutation.mutate()}
          >
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            {summarizeMutation.isPending
              ? 'Summarizing…'
              : summarizeMutation.data
                ? 'Re-generate summary'
                : 'Summarize'}
          </Button>
          {summarizeMutation.data && (
            <p className="text-sm text-muted-foreground leading-relaxed border-l-2 border-border pl-3">
              {summarizeMutation.data.summary}
            </p>
          )}
          {summarizeMutation.isError && (
            <p className="text-sm text-destructive">
              {(summarizeMutation.error as any)?.response?.data?.error ?? 'Failed to generate summary.'}
            </p>
          )}
        </div>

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

            <form
              onSubmit={handleSubmit((values) => replyMutation.mutate(values))}
              className="space-y-3 pt-2 border-t"
              noValidate
            >
              <Textarea
                placeholder="Write a reply…"
                rows={3}
                className="resize-none"
                disabled={replyMutation.isPending}
                {...register('body')}
              />
              {polishMutation.isError && (
                <p className="text-sm text-destructive">
                  {(polishMutation.error as any)?.response?.data?.error ?? 'Failed to polish reply.'}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!hasBody || polishMutation.isPending || replyMutation.isPending}
                  onClick={() => {
                    const body = getValues('body')
                    if (body.trim()) polishMutation.mutate(body)
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  {polishMutation.isPending ? 'Polishing…' : 'Polish'}
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!hasBody || isSubmitting || replyMutation.isPending || polishMutation.isPending}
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
