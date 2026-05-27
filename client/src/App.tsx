import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Outlet } from 'react-router'
import { authClient } from './lib/auth-client'
import Login from './pages/Login'
import Navbar from './components/Navbar'

function Home() {
  const [status, setStatus] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Helpdesk</h1>
      <p className="mt-2 text-sm text-gray-500">
        Server status: <span className="font-mono">{status ?? 'loading...'}</span>
      </p>
    </div>
  )
}

function AuthLayout() {
  const { data: session, isPending } = authClient.useSession()
  if (isPending) return null
  if (!session) return <Navigate to="/login" />
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AuthLayout />}>
        <Route path="/" element={<Home />} />
      </Route>
    </Routes>
  )
}

export default App
