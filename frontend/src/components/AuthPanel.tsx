import { useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { LoginPayload, RegisterPayload } from '../api'

const defaultRegister: RegisterPayload = {
  name: '',
  email: '',
  password: '',
  role: 'student',
}

const defaultLogin: LoginPayload = {
  email: '',
  password: '',
}

type Props = {
  onRegister: (payload: RegisterPayload) => Promise<void>
  onLogin: (payload: LoginPayload) => Promise<void>
  loading?: boolean
}

const AuthPanel: FC<Props> = ({ onRegister, onLogin, loading }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [registerForm, setRegisterForm] = useState(defaultRegister)
  const [loginForm, setLoginForm] = useState(defaultLogin)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      if (mode === 'register') {
        await onRegister({
          ...registerForm,
          name: registerForm.name.trim(),
          email: registerForm.email.trim().toLowerCase(),
          role: registerForm.role || 'student',
        })
        setRegisterForm(defaultRegister)
      } else {
        await onLogin({
          email: loginForm.email.trim().toLowerCase(),
          password: loginForm.password,
        })
        setLoginForm(defaultLogin)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-800">College Club Manager</h1>
        <p className="mt-2 text-sm text-slate-500">
          {mode === 'register' ? 'Create an account to start managing clubs.' : 'Log in to continue.'}
        </p>
        <div className="mt-6 flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 rounded-md border px-3 py-2 font-medium transition ${
              mode === 'login'
                ? 'border-sky-500 bg-sky-100 text-sky-700'
                : 'border-slate-200 text-slate-600 hover:border-sky-400 hover:text-sky-600'
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 rounded-md border px-3 py-2 font-medium transition ${
              mode === 'register'
                ? 'border-sky-500 bg-sky-100 text-sky-700'
                : 'border-slate-200 text-slate-600 hover:border-sky-400 hover:text-sky-600'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <>
              <label className="flex flex-col text-sm text-slate-600">
                Full name
                <input
                  required
                  className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={registerForm.name}
                  onChange={(event) => setRegisterForm((prev) => ({ ...prev, name: event.target.value }))}
                  disabled={submitting || loading}
                />
              </label>
              <label className="flex flex-col text-sm text-slate-600">
                Role
                <select
                  className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={registerForm.role}
                  onChange={(event) => {
                    const role = event.target.value as RegisterPayload['role']
                    if (role === 'admin' && !registerForm.email.endsWith('@admin.com')) {
                      setError('Admin accounts must use an @admin.com email address')
                      return
                    }
                    setRegisterForm((prev) => ({ ...prev, role }))
                  }}
                  disabled={submitting || loading}
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </>
          )}

          <label className="flex flex-col text-sm text-slate-600">
            Email
            <input
              required
              type="email"
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
              value={mode === 'register' ? registerForm.email : loginForm.email}
              onChange={(event) =>
                mode === 'register'
                  ? setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                  : setLoginForm((prev) => ({ ...prev, email: event.target.value }))
              }
              disabled={submitting || loading}
            />
          </label>

          <label className="flex flex-col text-sm text-slate-600">
            Password
            <input
              required
              type="password"
              minLength={6}
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
              value={mode === 'register' ? registerForm.password : loginForm.password}
              onChange={(event) =>
                mode === 'register'
                  ? setRegisterForm((prev) => ({ ...prev, password: event.target.value }))
                  : setLoginForm((prev) => ({ ...prev, password: event.target.value }))
              }
              disabled={submitting || loading}
            />
          </label>

          {error && <p className="text-sm text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AuthPanel
