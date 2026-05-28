import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import UserTable from '@/components/UserTable'
import CreateUserDialog from '@/components/CreateUserDialog'

type User = {
  id: string
  name: string | null
  email: string
  role: 'admin' | 'agent'
  emailVerified: boolean
  createdAt: string
}

const API = import.meta.env.VITE_API_URL

export default function UsersPage() {
  const [dialogOpen, setDialogOpen] = useState(false)

  const { data: users, isPending, isError } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () =>
      axios.get<User[]>(`${API}/api/admin/users`, { withCredentials: true })
        .then((r) => r.data),
  })

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <Button onClick={() => setDialogOpen(true)}>Create User</Button>
      </div>

      {isError && <p className="text-sm text-destructive">Failed to load users</p>}

      <UserTable users={users} isPending={isPending} />

      <CreateUserDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
