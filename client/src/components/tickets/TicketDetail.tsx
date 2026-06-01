import { Card, CardContent } from '@/components/ui/card'
import { SenderAvatar } from '@/components/SenderAvatar'
import { MetaLabel } from '@/components/MetaLabel'
import type { Ticket } from '@/lib/types'

export function TicketDetail({ ticket }: { ticket: Ticket }) {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground/60">
          #{ticket.id.slice(-8).toUpperCase()}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{ticket.subject}</h1>
      </div>

      <div className="flex items-center gap-2.5">
        <SenderAvatar name={ticket.fromName} email={ticket.fromEmail} />
        <div className="min-w-0">
          {ticket.fromName && (
            <p className="text-sm font-medium leading-tight truncate">{ticket.fromName}</p>
          )}
          <p className="text-xs text-muted-foreground truncate">{ticket.fromEmail}</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <MetaLabel>Message</MetaLabel>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {ticket.body}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
