import type { FC } from 'react'
import { useState } from 'react'
import type { FeedbackForm } from '../types/forms'

type Props = {
  clubId: string
  onSubmit: (data: Omit<FeedbackForm, 'createdAt' | 'status'>) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

const ClubFeedbackForm: FC<Props> = ({ clubId, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState<Omit<FeedbackForm, 'createdAt' | 'status'>>({
    clubId,
    subject: '',
    message: '',
    category: 'other'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Subject</label>
        <input
          type="text"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          value={form.subject}
          onChange={(e) => setForm(prev => ({ ...prev, subject: e.target.value }))}
          placeholder="Brief description of your concern"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Category</label>
        <select
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          value={form.category}
          onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value as FeedbackForm['category'] }))}
          disabled={loading}
        >
          <option value="attendance">Attendance</option>
          <option value="timing">Timing</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Message</label>
        <textarea
          required
          rows={4}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          value={form.message}
          onChange={(e) => setForm(prev => ({ ...prev, message: e.target.value }))}
          placeholder="Describe your issue in detail"
          disabled={loading}
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md border border-transparent bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
          disabled={loading}
        >
          Submit Feedback
        </button>
      </div>
    </form>
  )
}

export default ClubFeedbackForm