import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import UserTable from '@/components/UserTable'
import CreateUserDialog from '@/components/CreateUserDialog'
import EditUserDialog from '@/components/EditUserDialog'
import DeleteUserDialog from '@/components/DeleteUserDialog'
import type { User } from '@/lib/types'

const API = import.meta.env.VITE_API_URL ?? ""

type DialogState =
  | { mode: 'create' }
  | { mode: 'edit'; user: User }
  | { mode: 'delete'; user: User }

export default function UsersPage() {
  const [dialog, setDialog] = useState<DialogState | null>(null)

  const { data: users, isPending, isError } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () =>
      axios.get<User[]>(`${API}/api/admin/users`, { withCredentials: true })
        .then((r) => r.data),
  })

  const closeDialog = () => setDialog(null)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-xs font-bold tracking-widest uppercase text-muted-foreground/50 mb-1">Admin</p>
          <h1 className="text-3xl font-bold">Users</h1>
        </div>
        <Button onClick={() => setDialog({ mode: 'create' })}>Create User</Button>
      </div>

      {isError && <p className="text-sm text-destructive">Failed to load users</p>}

      <UserTable
        users={users}
        isPending={isPending}
        onEdit={(user) => setDialog({ mode: 'edit', user })}
        onDelete={(user) => setDialog({ mode: 'delete', user })}
      />

      <CreateUserDialog
        open={dialog?.mode === 'create'}
        onOpenChange={(open) => { if (!open) closeDialog() }}
      />

      <EditUserDialog
        user={dialog?.mode === 'edit' ? dialog.user : null}
        open={dialog?.mode === 'edit'}
        onOpenChange={(open) => { if (!open) closeDialog() }}
      />

      <DeleteUserDialog
        user={dialog?.mode === 'delete' ? dialog.user : null}
        open={dialog?.mode === 'delete'}
        onOpenChange={(open) => { if (!open) closeDialog() }}
      />
    </div>
  )
}
