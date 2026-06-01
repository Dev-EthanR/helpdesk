import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

type Props = { to: string; children: React.ReactNode }

export function BackLink({ to, children }: Props) {
  return (
    <Link
      to={to}
      className="link inline-flex items-center gap-1.5 text-sm text-muted-foreground mb-8"
    >
      <ArrowLeft className="h-4 w-4" />
      {children}
    </Link>
  )
}
