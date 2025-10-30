import { useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { AddMemberPayload } from '../api'
import type { MemberRole, MemberStatus } from '../types'

const roles: MemberRole[] = ['president', 'vice-president', 'secretary', 'treasurer', 'member', 'advisor']
const statuses: MemberStatus[] = ['active', 'pending', 'alumni']

type Props = {
  onAdd: (payload: AddMemberPayload) => Promise<void>
}

const AddMemberForm: FC<Props> = ({ onAdd }) => {
  const [form, setForm] = useState<AddMemberPayload>({ name: '', email: '', role: 'member', status: 'active' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await onAdd({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
      })
      setForm({ name: '', email: '', role: 'member', status: 'active' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add member')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-600">Add member</h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <input
          required
          placeholder="Full name"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
        />
        <input
          required
          type="email"
          placeholder="Email"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.email}
          onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
        />
        <select
          className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.role}
          onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value as MemberRole }))}
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role.replace('-', ' ')}
            </option>
          ))}
        </select>
        <select
          className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.status}
          onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value as MemberStatus }))}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center rounded-md bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {submitting ? 'Adding…' : 'Add member'}
      </button>
    </form>
  )
}

export default AddMemberForm
