import { useState } from 'react'
import { Button, inputStyle } from './ui'

interface LoginProps {
  onSignIn: (email: string, password: string) => Promise<{ error: { message?: string } | null }>
  onSignUp: (email: string, password: string) => Promise<{ error: { message?: string } | null }>
  supabaseEnabled: boolean
}

export function Login({ onSignIn, onSignUp, supabaseEnabled }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handle(action: 'in' | 'up') {
    setError(null)
    const run = action === 'in' ? onSignIn : onSignUp
    const result = await run(email, password)
    if (result.error) {
      setError(result.error.message ?? 'Authentication failed')
    }
  }

  return (
    <div className="mx-auto mt-20 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Flight Board</h1>
      <p className="mt-2 text-sm text-slate-600">
        {supabaseEnabled ? 'Sign in to sync jobs and exams.' : 'Supabase env missing. Local guest mode is active.'}
      </p>
      <div className="mt-4 space-y-3">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={inputStyle} />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          className={inputStyle}
        />
      </div>
      {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
      <div className="mt-4 flex gap-2">
        <Button className="flex-1" onClick={() => void handle('in')}>
          Sign in
        </Button>
        <Button className="flex-1 bg-slate-700 hover:bg-slate-600" onClick={() => void handle('up')}>
          Sign up
        </Button>
      </div>
    </div>
  )
}
