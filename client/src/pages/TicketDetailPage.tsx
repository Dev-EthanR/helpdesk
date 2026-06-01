import { useParams } from 'react-router'
import { BackLink } from '@/components/BackLink'
import { TicketDetailContainer } from '@/components/tickets/TicketDetailContainer'

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>()

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <BackLink to="/tickets">Back to tickets</BackLink>
      {id && <TicketDetailContainer ticketId={id} />}
    </div>
  )
}
