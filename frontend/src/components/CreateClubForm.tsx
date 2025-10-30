import { useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { CreateClubPayload } from '../api'

type Props = {
  onCreate: (payload: CreateClubPayload) => Promise<void>
}

const initialState: CreateClubPayload = {
  name: '',
  description: '',
  category: '',
  meetingDay: '',
  meetingTime: '',
  meetingLocation: '',
  createdBy: '',
}

const CreateClubForm: FC<Props> = ({ onCreate }) => {
  const [form, setForm] = useState(initialState)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (key: keyof CreateClubPayload, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await onCreate({
        ...form,
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        category: form.category?.trim() || undefined,
        meetingDay: form.meetingDay?.trim() || undefined,
        meetingTime: form.meetingTime?.trim() || undefined,
        meetingLocation: form.meetingLocation?.trim() || undefined,
        createdBy: form.createdBy?.trim() || undefined,
      })
      setForm(initialState)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create club')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-slate-700">Create a Club</h2>
        <p className="mt-1 text-sm text-slate-500">Capture the basics so members can discover it.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col text-sm text-slate-600">
          Name
          <input
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.name}
            onChange={(event) => handleChange('name', event.target.value)}
            required
          />
        </label>
        <label className="flex flex-col text-sm text-slate-600">
          Category
          <input
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.category}
            onChange={(event) => handleChange('category', event.target.value)}
            placeholder="STEM, Arts, Service..."
          />
        </label>
        <label className="flex flex-col text-sm text-slate-600 md:col-span-2">
          Description
          <textarea
            className="mt-1 min-h-20 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.description}
            onChange={(event) => handleChange('description', event.target.value)}
            placeholder="What makes this club unique?"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="flex flex-col text-sm text-slate-600">
          Meeting Day
          <input
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.meetingDay}
            onChange={(event) => handleChange('meetingDay', event.target.value)}
            placeholder="e.g. Wednesdays"
          />
        </label>
        <label className="flex flex-col text-sm text-slate-600">
          Meeting Time
          <input
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.meetingTime}
            onChange={(event) => handleChange('meetingTime', event.target.value)}
            placeholder="3:30 PM"
          />
        </label>
        <label className="flex flex-col text-sm text-slate-600">
          Location
          <input
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.meetingLocation}
            onChange={(event) => handleChange('meetingLocation', event.target.value)}
            placeholder="Room 204"
          />
        </label>
      </div>

      <label className="flex flex-col text-sm text-slate-600">
        Primary Contact
        <input
          className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.createdBy}
          onChange={(event) => handleChange('createdBy', event.target.value)}
          placeholder="Name of the founder or advisor"
        />
      </label>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting || !form.name.trim()}
        className="inline-flex items-center justify-center rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? 'Creating…' : 'Create Club'}
      </button>
    </form>
  )
}

export default CreateClubForm
