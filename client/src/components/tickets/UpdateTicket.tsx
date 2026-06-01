import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MetaLabel } from '@/components/MetaLabel'
import type { Ticket } from '@/lib/types'

type Agent = { id: string; name: string | null; email: string }

const STATUS_STYLES: Record<Ticket['status'], string> = {
  new: 'bg-blue-500/10 text-blue-400 ring-blue-500/20',
  processing: 'bg-orange-500/10 text-orange-400 ring-orange-500/20',
  open: 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
  resolved: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
  closed: 'bg-white/5 text-muted-foreground ring-white/10',
}

const STATUS_DOT: Record<Ticket['status'], string> = {
  new: 'bg-blue-500',
  processing: 'bg-orange-500 dot-pulse',
  open: 'bg-amber-500 dot-pulse',
  resolved: 'bg-emerald-500',
  closed: 'bg-muted-foreground',
}

type Props = {
  ticket: Ticket
  agents: Agent[]
  onAssign: (assigneeId: string | null) => void
  isAssigning: boolean
}

export function UpdateTicket({ ticket, agents, onAssign, isAssigning }: Props) {
  return (
    <Card>
      <CardContent className="pt-5 space-y-5">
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

        <div className="space-y-2">
          <MetaLabel>Assignee</MetaLabel>
          <Select
            value={ticket.assigneeId ?? ''}
            onValueChange={(val) => onAssign(val === '' ? null : val)}
            disabled={isAssigning}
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

        <div className="border-t pt-5 space-y-4">
          <div className="space-y-1.5">
            <MetaLabel>Received</MetaLabel>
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
          <div className="space-y-1.5">
            <MetaLabel>Updated</MetaLabel>
            <p className="text-sm">
              {new Date(ticket.updatedAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
              })}
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date(ticket.updatedAt).toLocaleTimeString('en-US', {
                hour: 'numeric', minute: '2-digit',
              })}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
