import { useParams, Link } from 'react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { ArrowLeft } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Ticket } from '@/lib/types'

const API = import.meta.env.VITE_API_URL

type Agent = { id: string; name: string | null; email: string }

const STATUS_STYLES: Record<Ticket['status'], string> = {
  open: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  resolved: 'bg-green-50 text-green-700 ring-green-600/20',
  closed: 'bg-muted text-muted-foreground ring-border',
}

const STATUS_DOT: Record<Ticket['status'], string> = {
  open: 'bg-blue-500',
  resolved: 'bg-green-500',
  closed: 'bg-muted-foreground',
}

function SenderAvatar({ name, email }: { name: string | null; email: string }) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : email[0].toUpperCase()
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold select-none">
      {initials}
    </div>
  )
}

function MetaLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </p>
  )
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data: ticket, isPending, isError } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () =>
      axios
        .get<Ticket>(`${API}/api/tickets/${id}`, { withCredentials: true })
        .then((r) => r.data),
  })

  const { data: agents = [] } = useQuery({
    queryKey: ['agents'],
    queryFn: () =>
      axios
        .get<Agent[]>(`${API}/api/tickets/agents`, { withCredentials: true })
        .then((r) => r.data),
  })

  const assignMutation = useMutation({
    mutationFn: (assigneeId: string | null) =>
      axios.patch(
        `${API}/api/tickets/${id}/assignee`,
        { assigneeId },
        { withCredentials: true },
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tickets', id] }),
  })

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Link
        to="/tickets"
        className="link inline-flex items-center gap-1.5 text-sm text-muted-foreground mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to tickets
      </Link>

      {isError && (
        <p className="text-sm text-destructive">Failed to load ticket.</p>
      )}

      {isPending ? (
        <TicketSkeleton />
      ) : ticket ? (
        <div className="space-y-5">
          <div className="space-y-1">
            <p className="font-mono text-[11px] tracking-wide text-muted-foreground/60">
              #{id?.slice(-8).toUpperCase()}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">{ticket.subject}</h1>
          </div>

          <Card>
            <CardContent className="pt-5 grid grid-cols-3 gap-x-6 gap-y-5">
              <div className="space-y-2.5">
                <MetaLabel>From</MetaLabel>
                <div className="flex items-center gap-2.5">
                  <SenderAvatar name={ticket.fromName} email={ticket.fromEmail} />
                  <div className="min-w-0">
                    {ticket.fromName && (
                      <p className="text-sm font-medium leading-tight truncate">{ticket.fromName}</p>
                    )}
                    <p className="text-xs text-muted-foreground truncate">{ticket.fromEmail}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <MetaLabel>Status</MetaLabel>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[ticket.status]}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[ticket.status]}`} />
                    {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                  </span>
                </div>
                <div className="space-y-2">
                  <MetaLabel>Category</MetaLabel>
                  <p className="text-sm capitalize">{ticket.category.replace(/_/g, ' ')}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <MetaLabel>Assignee</MetaLabel>
                  <Select
                    value={ticket.assigneeId ?? ''}
                    onValueChange={(val) =>
                      assignMutation.mutate(val === '' ? null : val)
                    }
                    disabled={assignMutation.isPending}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {(v: string) => {
                          if (!v) return 'Unassigned'
                          const a = agents.find((a) => a.id === v)
                          return a?.name ?? a?.email ?? 'Unassigned'
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Unassigned</SelectItem>
                      {agents.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>
                          {agent.name ?? agent.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <MetaLabel>Received</MetaLabel>
                  <div>
                    <p className="text-sm">
                      {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(ticket.createdAt).toLocaleTimeString('en-US', {
                        hour: 'numeric', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 space-y-4">
              <MetaLabel>Message</MetaLabel>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {ticket.body}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

function TicketSkeleton() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-7 w-2/3" />
      </div>
      <div className="rounded-xl ring-1 ring-foreground/10 bg-card p-5">
        <div className="grid grid-cols-3 gap-6">
          <div className="space-y-3">
            <Skeleton className="h-3 w-8" />
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
      </div>
      <div className="rounded-xl ring-1 ring-foreground/10 bg-card p-5 space-y-4">
        <Skeleton className="h-3 w-16" />
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
      </div>
    </div>
  )
}
