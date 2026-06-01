import { Routes, Route, Navigate, Outlet } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { authClient } from './lib/auth-client'
import Login from './pages/Login'
import Sidebar from './components/Sidebar'
import UsersPage from './pages/UsersPage'
import TicketsPage from './pages/TicketsPage'
import TicketDetailPage from './pages/TicketDetailPage'
import DashboardPage from './pages/DashboardPage'
import { Skeleton } from './components/ui/skeleton'

function Home() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => axios.get<{ status: string }>('/api/health').then((r) => r.data),
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Helpdesk</h1>
      <p className="mt-2 text-sm text-gray-500">
        Server status:{' '}
        {isPending
          ? <Skeleton className="inline-block h-4 w-12 align-middle" />
          : <span className="font-mono">{isError ? 'error' : data?.status}</span>}
      </p>
    </div>
  )
}

function AuthLayout() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending) return null
  if (!session) return <Navigate to="/login" />
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

function AdminGuard() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending) return null
  const role = (session?.user as unknown as { role: string } | undefined)?.role
  if (role !== 'admin') return <Navigate to="/" />
  return <Outlet />
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AuthLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/tickets/:id" element={<TicketDetailPage />} />
        <Route element={<AdminGuard />}>
          <Route path="/admin/users" element={<UsersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
