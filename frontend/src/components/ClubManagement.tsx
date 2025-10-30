import type { FC } from 'react'
import type { Club } from '../types'

type ClubManagementProps = {
  club: Club
  onUpdate: (updates: {
    name?: string
    description?: string
    meetingDay?: string
    meetingTime?: string
    meetingLocation?: string
    category?: string
  }) => Promise<void>
  onAddNote: (note: string) => Promise<void>
  onRemoveMember: (memberId: string) => Promise<void>
}

const ClubManagement: FC<ClubManagementProps> = ({
  club,
  onUpdate,
  onAddNote,
  onRemoveMember,
}) => {
  return (
    <div className="space-y-6">
      {/* Club Details Section */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">Club Details</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                Club Name
              </label>
              <input
                type="text"
                id="name"
                defaultValue={club.name}
                onBlur={(e) => onUpdate({ name: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700">
                Category
              </label>
              <input
                type="text"
                id="category"
                defaultValue={club.category}
                onBlur={(e) => onUpdate({ category: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                defaultValue={club.description}
                onBlur={(e) => onUpdate({ description: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Meeting Schedule Section */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">Meeting Schedule</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="meetingDay" className="block text-sm font-medium text-slate-700">
                Meeting Day
              </label>
              <input
                type="text"
                id="meetingDay"
                defaultValue={club.meetingDay}
                onBlur={(e) => onUpdate({ meetingDay: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="e.g. Monday"
              />
            </div>
            <div>
              <label htmlFor="meetingTime" className="block text-sm font-medium text-slate-700">
                Meeting Time
              </label>
              <input
                type="time"
                id="meetingTime"
                defaultValue={club.meetingTime}
                onChange={(e) => onUpdate({ meetingTime: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
            <div>
              <label htmlFor="meetingLocation" className="block text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                type="text"
                id="meetingLocation"
                defaultValue={club.meetingLocation}
                onBlur={(e) => onUpdate({ meetingLocation: e.target.value })}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                placeholder="e.g. Room 101"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Members Section */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">Members ({club.members.length})</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Name</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Email</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Role</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-slate-500">Status</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wide text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {club.members.map((member) => (
                  <tr key={member._id}>
                    <td className="whitespace-nowrap px-3 py-2 text-sm text-slate-800">{member.name}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-sm text-slate-600">{member.email}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-sm capitalize text-slate-600">{member.role}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-sm capitalize text-slate-600">{member.status}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      <button
                        onClick={() => onRemoveMember(member._id)}
                        className="text-sm font-medium text-rose-600 hover:text-rose-700"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Notes Section */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">Notes & Announcements</h3>
          <div>
            <textarea
              rows={3}
              className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              placeholder="Type a note or announcement..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  onAddNote(e.currentTarget.value)
                  e.currentTarget.value = ''
                }
              }}
            />
            <p className="mt-1 text-xs text-slate-500">Press Enter to post. Use Shift+Enter for new line.</p>
          </div>
          <div className="space-y-3">
            {club.messages?.map((message) => (
              <div key={message._id} className="rounded-lg bg-slate-50 p-4">
                <p className="whitespace-pre-wrap text-sm text-slate-700">{message.text}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Posted {new Date(message.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default ClubManagement