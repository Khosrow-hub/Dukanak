
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="bg-slate-mid text-lime-pale p-4 rounded-b-xl shadow-md">
          <h1 className="text-xl font-bold">Dukanak</h1>
        </header>
        <main className="flex-1 p-4">
          <Routes>
            <Route path="/" element={<div className="text-center mt-10">Welcome to Dukanak</div>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}