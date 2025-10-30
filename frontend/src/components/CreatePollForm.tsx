import { useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { CreatePollPayload } from '../api'

const CreatePollForm: FC<{ onCreate: (payload: CreatePollPayload) => Promise<void> }> = ({ onCreate }) => {
  const [form, setForm] = useState<CreatePollPayload>({
    title: '',
    description: '',
    options: ['', ''],
    isAnonymous: false,
    allowMultiple: false,
    weightType: 'equal',
    closingDate: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateOption = (index: number, value: string) => {
    setForm((prev) => {
      const copy = [...prev.options]
      copy[index] = value
      return { ...prev, options: copy }
    })
  }

  const addOption = () => {
    setForm((prev) => ({ ...prev, options: [...prev.options, ''] }))
  }

  const removeOption = (index: number) => {
    setForm((prev) => ({ ...prev, options: prev.options.filter((_, optionIndex) => optionIndex !== index) }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await onCreate({
        ...form,
        title: form.title.trim(),
        description: form.description?.trim() || undefined,
        options: form.options.map((option) => option.trim()),
        closingDate: form.closingDate || undefined,
      })
      setForm({
        title: '',
        description: '',
        options: ['', ''],
        isAnonymous: false,
        allowMultiple: false,
        weightType: 'equal',
        closingDate: '',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create poll')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-600">Launch a poll</h3>
      <input
        required
        placeholder="Poll question"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        value={form.title}
        onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
      />
      <textarea
        placeholder="Context or instructions"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        value={form.description}
        onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
      />
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Options</p>
        {form.options.map((option, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              required
              placeholder={`Option ${index + 1}`}
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
              value={option}
              onChange={(event) => updateOption(index, event.target.value)}
            />
            {form.options.length > 2 && (
              <button
                type="button"
                className="rounded-md border border-rose-300 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                onClick={() => removeOption(index)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-sky-400 hover:text-sky-600"
          onClick={addOption}
        >
          Add option
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={form.isAnonymous ?? false}
            onChange={(event) => setForm((prev) => ({ ...prev, isAnonymous: event.target.checked }))}
          />
          Anonymous voting
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={form.allowMultiple ?? false}
            onChange={(event) => setForm((prev) => ({ ...prev, allowMultiple: event.target.checked }))}
          />
          Allow multiple choices
        </label>
      </div>
      <label className="text-xs uppercase tracking-wide text-slate-500">
        Weighting
        <select
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.weightType}
          onChange={(event) => setForm((prev) => ({ ...prev, weightType: event.target.value as CreatePollPayload['weightType'] }))}
        >
          <option value="equal">Equal weight</option>
          <option value="weighted">Weighted by voter</option>
        </select>
      </label>
      <label className="text-xs uppercase tracking-wide text-slate-500">
        Closing date (optional)
        <input
          type="date"
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.closingDate || ''}
          onChange={(event) => setForm((prev) => ({ ...prev, closingDate: event.target.value }))}
        />
      </label>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting || !form.title.trim()}
        className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {submitting ? 'Launching…' : 'Create poll'}
      </button>
    </form>
  )
}

export default CreatePollForm
