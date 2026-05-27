import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router'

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

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}

export default App
