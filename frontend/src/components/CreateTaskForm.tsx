import { useState } from 'react'
import type { FC, FormEvent } from 'react'
import type { CreateTaskPayload } from '../api'
import type { Member } from '../types'

const priorities: CreateTaskPayload['priority'][] = ['low', 'medium', 'high']

const CreateTaskForm: FC<{ members: Member[]; onCreate: (payload: CreateTaskPayload) => Promise<void> }> = ({
  members,
  onCreate,
}) => {
  const [form, setForm] = useState<CreateTaskPayload>({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    status: 'todo',
    assigneeIds: [],
    createdBy: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAssigneesChange = (selected: string[]) => {
    setForm((prev) => ({ ...prev, assigneeIds: selected }))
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
        dueDate: form.dueDate || undefined,
        assigneeIds: form.assigneeIds?.length ? form.assigneeIds : undefined,
        createdBy: form.createdBy?.trim() || undefined,
      })
      setForm({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
        status: 'todo',
        assigneeIds: [],
        createdBy: '',
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create task')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-600">Plan a task</h3>
      <input
        required
        placeholder="Task title"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        value={form.title}
        onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
      />
      <textarea
        placeholder="Details"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        value={form.description}
        onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="text-xs uppercase tracking-wide text-slate-500">
          Due date
          <input
            type="date"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.dueDate || ''}
            onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))}
          />
        </label>
        <label className="text-xs uppercase tracking-wide text-slate-500">
          Priority
          <select
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
            value={form.priority}
            onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value as CreateTaskPayload['priority'] }))}
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="text-xs uppercase tracking-wide text-slate-500">
        Assign to
        <select
          multiple
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
          value={form.assigneeIds || []}
          onChange={(event) => {
            const selected = Array.from(event.target.selectedOptions).map((option) => option.value)
            handleAssigneesChange(selected)
          }}
        >
          {members.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          ))}
        </select>
      </label>
      <input
        placeholder="Task owner or reporter"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
        value={form.createdBy || ''}
        onChange={(event) => setForm((prev) => ({ ...prev, createdBy: event.target.value }))}
      />
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting || !form.title.trim()}
        className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {submitting ? 'Saving…' : 'Create task'}
      </button>
    </form>
  )
}

export default CreateTaskForm
