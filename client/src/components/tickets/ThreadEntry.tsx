import type { Message } from '@helpdesk/core'

export function ThreadEntry({ message }: { message: Message }) {
  const isAgent = message.senderType === 'agent'
  return (
    <div className="flex gap-3">
      <div
        className={`avatar-circle h-8 w-8 text-xs mt-0.5 ${
          isAgent ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        }`}
      >
        {isAgent ? 'AG' : 'CU'}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-1.5">
          <span className="text-sm font-semibold">{isAgent ? 'Agent' : 'Customer'}</span>
          <span className="text-xs text-muted-foreground">
            {new Date(message.createdAt).toLocaleString('en-US', {
              month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
            })}
          </span>
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
          {message.body}
        </p>
      </div>
    </div>
  )
}
