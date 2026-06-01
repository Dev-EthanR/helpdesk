export function SenderAvatar({ name, email }: { name: string | null; email: string }) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : email[0].toUpperCase()
  return (
    <div className="avatar-circle h-9 w-9 bg-primary text-primary-foreground text-sm">
      {initials}
    </div>
  )
}
