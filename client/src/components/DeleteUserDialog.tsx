import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import type { User } from '@/lib/types'

const API = import.meta.env.VITE_API_URL ?? ""

interface DeleteUserDialogProps {
  user: User | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function DeleteUserDialog({ user, open, onOpenChange }: DeleteUserDialogProps) {
  const queryClient = useQueryClient()

  const deleteUser = useMutation({
    mutationFn: () =>
      axios.delete(`${API}/api/admin/users/${user!.id}`, { withCredentials: true }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      onOpenChange(false)
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete User</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground py-2">
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{user?.name ?? user?.email}</span>?
          This action cannot be undone.
        </p>

        {deleteUser.isError && (
          <p className="text-sm text-destructive">
            {axios.isAxiosError(deleteUser.error)
              ? (deleteUser.error.response?.data as { error?: string })?.error ?? 'Failed to delete user'
              : 'Failed to delete user'}
          </p>
        )}

        <DialogFooter showCloseButton>
          <Button
            variant="destructive"
            disabled={deleteUser.isPending}
            onClick={() => deleteUser.mutate()}
          >
            {deleteUser.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
